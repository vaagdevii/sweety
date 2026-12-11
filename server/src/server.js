const env = require('./config/env');
const { pool } = require('./config/db');
const logger = require('./utils/logger');
const { createApp } = require('./app');

// Express 5 hands listen errors (e.g. port already in use) to this callback instead of throwing.
const server = createApp().listen(env.PORT, (err) => {
  if (err) {
    const reason = err.code === 'EADDRINUSE' ? `port ${env.PORT} is already in use (is another copy running?)` : err.message;
    logger.fatal(`Sweety API could not start: ${reason}`);
    process.exit(1);
  }
  logger.info(`Sweety API listening on http://localhost:${env.PORT}`);
});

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
