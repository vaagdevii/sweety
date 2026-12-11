const { createReportCache } = require('../../src/cache/reportCache');

/** Minimal in-memory stand-in for the three Redis commands the cache uses. */
function fakeRedis() {
  const store = new Map();
  return {
    store,
    get: async (k) => store.get(k) ?? null,
    set: async (k, v) => store.set(k, v),
    incr: async (k) => {
      const n = Number(store.get(k) || 0) + 1;
      store.set(k, String(n));
      return n;
    },
  };
}

describe('report cache', () => {
  test('serves repeated reads from the cache', async () => {
    const cache = createReportCache(fakeRedis());
    const load = jest.fn().mockResolvedValue({ avg: 120 });
    await cache.remember(1, 'summary', '2026-10-15', load);
    expect(await cache.remember(1, 'summary', '2026-10-15', load)).toEqual({ avg: 120 });
    expect(load).toHaveBeenCalledTimes(1);
  });

  test("invalidate() bumps only that user's version", async () => {
    const cache = createReportCache(fakeRedis());
    const load = jest.fn().mockResolvedValue({});
    await cache.remember(1, 'summary', 'd', load);
    await cache.remember(2, 'summary', 'd', load);
    await cache.invalidate(1);
    await cache.remember(1, 'summary', 'd', load); // miss: new version
    await cache.remember(2, 'summary', 'd', load); // still a hit
    expect(load).toHaveBeenCalledTimes(3);
    expect(await cache.keyFor(1, 'summary', 'd')).toBe('report:1:v1:summary:d');
  });

  test('works without Redis, and survives Redis errors', async () => {
    const broken = { get: () => Promise.reject(new Error('down')), set: () => Promise.reject(new Error('down')), incr: () => Promise.reject(new Error('down')) };
    for (const client of [null, broken]) {
      const cache = createReportCache(client);
      const load = jest.fn().mockResolvedValue('fresh');
      expect(await cache.remember(1, 'summary', 'd', load)).toBe('fresh');
      await expect(cache.invalidate(1)).resolves.toBeNull();
    }
  });
});
