/**
 * BullMQ worker process (run with `npm run worker`, separate from the API).
 * Schedules "daily-reminder" every evening at 20:00 in APP_TIMEZONE and processes it.
 */
const { Queue, Worker } = require('bullmq');
const env = require('../config/env');
const { pool } = require('../config/db');
const logger = require('../utils/logger');
const { todayIn } = require('../utils/dates');
const { runDailyReminder } = require('./reminder.job');

const QUEUE = 'reminders';
const JOB = 'daily-reminder';

async function main() {
  if (!env.redisUrl) {
    logger.error('REDIS_URL is not set: the reminder worker needs Redis.');
    process.exit(1);
  }
  // BullMQ requires maxRetriesPerRequest: null on its connections.
  const connection = { url: env.redisUrl, maxRetriesPerRequest: null };

  const queue = new Queue(QUEUE, { connection });
  // Upsert is idempotent: restarting the worker never creates a second schedule.
  await queue.upsertJobScheduler(JOB, { pattern: '0 20 * * *', tz: env.APP_TIMEZONE }, { name: JOB });

  const worker = new Worker(
    QUEUE,
    async (job) => {
      const date = job.data?.date || todayIn(env.APP_TIMEZONE);
      const logged = await runDailyReminder(date);
      for (const { userId, readingsCount } of logged) {
        logger.info({ userId, date, readingsCount }, `Reminder: user ${userId} logged ${readingsCount}/4 readings`);
      }
      return { date, reminders: logged.length };
    },
    { connection },
  );

  worker.on('completed', (job, result) => logger.info(result, `${job.name} completed`));
  worker.on('failed', (job, err) => logger.error({ err }, `${job?.name} failed`));
  logger.info(`Reminder worker started; "${JOB}" runs daily at 20:00 ${env.APP_TIMEZONE}`);

  const shutdown = async () => {
    await worker.close();
    await queue.close();
    await pool.end();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  logger.error({ err }, 'worker failed to start');
  process.exit(1);
});
