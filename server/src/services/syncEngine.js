import os from 'node:os';
import { PlatformAccount } from '../models/PlatformAccount.js';
import { CodingStat } from '../models/CodingStat.js';
import { SyncJob, SyncLog } from '../models/Sync.js';
import { getProvider } from '../integrations/providers/registry.js';
import { decryptSecret } from '../utils/crypto.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const WORKER_ID = `${os.hostname()}-${process.pid}`;
const LOCK_TTL_MS = 10 * 60 * 1000;

export async function runSyncForProvider(providerKey, trigger = 'manual') {
  const key = String(providerKey).toLowerCase();
  const provider = getProvider(key);
  if (!provider) {
    throw new Error(`Unknown provider: ${providerKey}`);
  }

  // Prevent concurrent execution for the same provider
  const activeLock = await SyncJob.findOne({
    provider: key,
    status: 'running',
    lockedAt: { $gt: new Date(Date.now() - LOCK_TTL_MS) }
  });
  if (activeLock) {
    return { skipped: true, reason: 'Sync already in progress', jobId: activeLock._id };
  }

  const job = await SyncJob.create({
    provider: key,
    trigger,
    status: 'running',
    lockedBy: WORKER_ID,
    lockedAt: new Date(),
    startedAt: new Date(),
    attempt: 1
  });

  try {
    const account = await PlatformAccount.findOne({ provider: key });
    let token = decryptSecret(account?.encryptedCredentials || '');
    if (key === 'github' && !token && env.GITHUB_TOKEN) {
      token = env.GITHUB_TOKEN;
    }

    const result = await provider.sync(account, token);

    job.status = 'completed';
    job.finishedAt = new Date();
    job.itemsProcessed = result?.processed || 0;
    job.itemsAdded = result?.added || 0;
    job.itemsUpdated = result?.updated || 0;
    await job.save();

    if (account) {
      account.lastSyncedAt = new Date();
      account.lastSuccessAt = new Date();
      account.healthStatus = account.connectionMode === 'link_only' ? 'unconfigured' : 'healthy';
      account.lastHealthMessage = result?.note || `Synced ${job.itemsProcessed} items`;
      await account.save();
    }

    await SyncLog.create({
      jobId: job._id,
      provider: key,
      level: 'info',
      message: result?.note || `Sync completed (${job.itemsProcessed} processed, ${job.itemsAdded} added, ${job.itemsUpdated} updated)`,
      details: { trigger, processed: job.itemsProcessed, added: job.itemsAdded, updated: job.itemsUpdated }
    });

    return { skipped: false, job, result };
  } catch (err) {
    logger.warn('Provider sync failed', { provider: key, error: err.message });

    const backoffMinutes = Math.min(60, 2 ** job.attempt);
    job.status = 'failed';
    job.finishedAt = new Date();
    job.errorMessage = err.message;
    job.nextRetryAt = job.attempt < job.maxAttempts ? new Date(Date.now() + backoffMinutes * 60 * 1000) : undefined;
    await job.save();

    await CodingStat.updateOne({ provider: key }, { $set: { stale: true } });
    await PlatformAccount.updateOne(
      { provider: key },
      {
        $set: {
          lastSyncedAt: new Date(),
          healthStatus: 'degraded',
          lastHealthMessage: err.message
        }
      }
    );

    await SyncLog.create({
      jobId: job._id,
      provider: key,
      level: 'error',
      message: `Sync failed: ${err.message}`,
      details: { trigger, nextRetryAt: job.nextRetryAt }
    });

    return { skipped: false, job, error: err.message };
  }
}

export async function runDueScheduledSyncs() {
  const accounts = await PlatformAccount.find({
    enabled: true,
    connectionMode: { $in: ['official_api', 'unofficial_public', 'oauth'] }
  });

  const now = Date.now();
  const results = [];
  for (const account of accounts) {
    const intervalMs = (account.syncIntervalMinutes || 60) * 60 * 1000;
    const last = account.lastSyncedAt ? account.lastSyncedAt.getTime() : 0;
    if (now - last >= intervalMs) {
      results.push(await runSyncForProvider(account.provider, 'scheduled'));
    }
  }
  return results;
}
