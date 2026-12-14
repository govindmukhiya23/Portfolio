import cron from 'node-cron';
import { runDueScheduledSyncs, runSyncForProvider } from '../services/syncEngine.js';
import { logger } from '../utils/logger.js';

let task = null;
let morningLinkedinTask = null;

export function startSyncScheduler() {
  if (!task) {
    // Check every 15 minutes for due provider intervals (GitHub 60m, LeetCode 6h, others 24h)
    task = cron.schedule('*/15 * * * *', async () => {
      try {
        await runDueScheduledSyncs();
      } catch (err) {
        logger.error('Scheduled sync tick failed', { error: err.message });
      }
    });
  }

  if (!morningLinkedinTask) {
    // Scan LinkedIn every morning at 08:00 AM server time
    morningLinkedinTask = cron.schedule('0 8 * * *', async () => {
      try {
        logger.info('Running daily 08:00 AM LinkedIn post scan');
        await runSyncForProvider('linkedin', 'scheduled');
      } catch (err) {
        logger.error('Daily 08:00 AM LinkedIn scan failed', { error: err.message });
      }
    });
  }

  logger.info('Background sync scheduler started (15m tick + 08:00 AM daily LinkedIn scan)');
  return task;
}

export function stopSyncScheduler() {
  if (task) {
    task.stop();
    task = null;
  }
  if (morningLinkedinTask) {
    morningLinkedinTask.stop();
    morningLinkedinTask = null;
  }
}
