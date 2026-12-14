import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { startSyncScheduler } from './jobs/syncScheduler.js';
import { logger } from './utils/logger.js';

async function main() {
  await connectDB();
  const app = createApp();
  startSyncScheduler();

  app.listen(env.PORT, () => {
    logger.info(`Portfolio API listening on port ${env.PORT}`, { env: env.NODE_ENV });
  });
}

main().catch(err => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});
