const Redis = require('ioredis');
const env = require('../config/env');
const logger = require('../utils/logger');

/**
 * Shared Redis client, or null when REDIS_URL is not set. Redis is an optimisation here:
 * every caller must keep working (just slower) when it is missing or down.
 */
let client = null;

if (env.redisUrl) {
  client = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 1, // fail fast instead of queueing requests while Redis is down
    enableOfflineQueue: false,
  });
  let warned = false;
  client.on('error', (err) => {
    if (!warned) logger.warn({ err: err.message }, 'Redis unavailable, continuing without cache');
    warned = true;
  });
  client.on('ready', () => {
    warned = false;
    logger.info('Redis connected');
  });
}

module.exports = { redis: client };
