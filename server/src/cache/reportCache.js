/**
 * Report cache with O(1) invalidation.
 *
 * Keys embed a per-user version number:  report:{userId}:v{version}:{kind}:{param}
 * A reading change bumps the version (INCR), so all of that user's cached reports become
 * unreachable at once — no key scanning — and simply expire through their TTL.
 */
const TTL_SECONDS = 60 * 60;

const versionKey = (userId) => `report:${userId}:version`;

function createReportCache(client) {
  // Every Redis call is wrapped: a cache failure must never fail the request.
  const safe = async (fn, fallback = null) => {
    if (!client) return fallback;
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };

  const keyFor = async (userId, kind, param) => {
    const version = (await safe(() => client.get(versionKey(userId)))) || '0';
    return `report:${userId}:v${version}:${kind}:${param}`;
  };

  return {
    keyFor,

    /** Return the cached value, or compute it with `load()` and cache the result. */
    async remember(userId, kind, param, load) {
      const key = await keyFor(userId, kind, param);
      const hit = await safe(() => client.get(key));
      if (hit) return JSON.parse(hit);

      const value = await load();
      await safe(() => client.set(key, JSON.stringify(value), 'EX', TTL_SECONDS));
      return value;
    },

    /** Call after any write to a user's readings. */
    invalidate: (userId) => safe(() => client.incr(versionKey(userId))),
  };
}

module.exports = { createReportCache, TTL_SECONDS };
