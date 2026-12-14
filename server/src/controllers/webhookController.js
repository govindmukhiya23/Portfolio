import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { runSyncForProvider } from '../services/syncEngine.js';
import { logger } from '../utils/logger.js';

const seenDeliveries = new Set();

export async function handleGithubWebhook(req, res, next) {
  try {
    const signature = req.get('x-hub-signature-256') || '';
    const deliveryId = req.get('x-github-delivery') || '';
    const event = req.get('x-github-event') || '';

    if (env.NODE_ENV === 'production' && !env.GITHUB_WEBHOOK_SECRET) {
      return res.status(503).json({ success: false, message: 'Webhook secret not configured' });
    }

    if (env.GITHUB_WEBHOOK_SECRET) {
      const expected =
        'sha256=' +
        crypto
          .createHmac('sha256', env.GITHUB_WEBHOOK_SECRET)
          .update(req.rawBody || '')
          .digest('hex');

      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
      }
    }

    if (deliveryId) {
      if (seenDeliveries.has(deliveryId)) {
        return res.status(200).json({ success: true, duplicate: true });
      }
      seenDeliveries.add(deliveryId);
      if (seenDeliveries.size > 1000) {
        const first = seenDeliveries.values().next().value;
        seenDeliveries.delete(first);
      }
    }

    logger.info('GitHub webhook received', { event, deliveryId });
    if (['push', 'repository', 'create', 'public'].includes(event)) {
      await runSyncForProvider('github', 'webhook');
    }

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
}
