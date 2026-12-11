const { redis } = require('./redis');

/**
 * Cache for data shared by all users (e.g. health articles). Uses Redis when available and a
 * small in-memory map otherwise, so it still saves repeat network calls in local development.
 */
const memory = new Map();

async function remember(key, ttlSeconds, load) {
  const now = Date.now();
  const local = memory.get(key);
  if (local && local.expires > now) return local.value;

  if (redis) {
    try {
      const hit = await redis.get(key);
      if (hit) return JSON.parse(hit);
    } catch {
      /* Redis down: fall through to load */
    }
  }

  const value = await load();
  if (value !== null && value !== undefined) {
    memory.set(key, { value, expires: now + ttlSeconds * 1000 });
    if (redis) redis.set(key, JSON.stringify(value), 'EX', ttlSeconds).catch(() => {});
  }
  return value;
}

module.exports = { remember };
