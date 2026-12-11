const env = require('./config/env');
const { pool } = require('./config/db');
const logger = require('./utils/logger');
const { createApp } = require('./app');

const server = createApp().listen(env.PORT, () => logger.info(`Sweety API listening on http://localhost:${env.PORT}`));

// Finish in-flight requests and close DB connections cleanly on Ctrl+C / container stop.
function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
