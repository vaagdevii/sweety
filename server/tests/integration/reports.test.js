const { app, request, pool, resetDb, signUp, today } = require('../helpers');
const { addDays } = require('../../src/utils/dates');

beforeEach(resetDb);
afterAll(() => pool.end());

const add = (auth, date, slot, value) => auth(request(app).post('/api/readings').send({ date, slot, value }));

describe('GET /api/reports', () => {
  test('computes daily, month-to-date and previous-month stats for the selected date', async () => {
    const { auth } = await signUp();
    await add(auth, '2026-10-15', 'morning_fasting', 100);
    await add(auth, '2026-10-15', 'after_lunch', 151);
    await add(auth, '2026-10-03', 'after_dinner', 90);
    await add(auth, '2026-10-16', 'after_lunch', 300); // after the selected date: excluded
    await add(auth, '2026-09-01', 'morning_fasting', 80);
    await add(auth, '2026-09-30', 'after_lunch', 200);
    await add(auth, '2026-09-30', 'after_dinner', 121);
    await add(auth, '2026-08-31', 'after_dinner', 500); // two months back: excluded

    const res = await auth(request(app).get('/api/reports?date=2026-10-15'));
    expect(res.status).toBe(200);
    const { daily, monthToDate, monthly } = res.body.data;

    expect(daily.range).toEqual({ from: '2026-10-15', to: '2026-10-15' });
    expect(daily.stats).toEqual({ count: 2, highest: 151, lowest: 100, average: 125.5 });
    expect(daily.readings.map((r) => [r.slot, r.value])).toEqual([
      ['morning_fasting', 100],
      ['after_lunch', 151],
    ]);

    expect(monthToDate.range).toEqual({ from: '2026-10-01', to: '2026-10-15' });
    expect(monthToDate.stats).toEqual({ count: 3, highest: 151, lowest: 90, average: 113.7 });

    expect(monthly.range).toEqual({ from: '2026-09-01', to: '2026-09-30' });
    expect(monthly.stats).toEqual({ count: 3, highest: 200, lowest: 80, average: 133.7 });
  });

  test('returns null stats (empty state) when there are no readings', async () => {
    const { auth } = await signUp();
    const res = await auth(request(app).get('/api/reports?date=2026-06-10'));
    const empty = { count: 0, highest: null, lowest: null, average: null };
    expect(res.body.data.daily).toMatchObject({ stats: empty, readings: [] });
    expect(res.body.data.monthToDate.stats).toEqual(empty);
    expect(res.body.data.monthly.stats).toEqual(empty);
  });

  test('defaults to today and rejects future dates', async () => {
    const { auth } = await signUp();
    expect((await auth(request(app).get('/api/reports'))).body.data.date).toBe(today());
    const future = await auth(request(app).get(`/api/reports?date=${addDays(today(), 1)}`));
    expect(future.status).toBe(400);
    expect(future.body.error.message).toBe('Date cannot be in the future.');
  });

  test('a new reading is reflected immediately (cache is invalidated on write)', async () => {
    const { auth } = await signUp();
    await add(auth, '2026-10-15', 'morning_fasting', 100);
    await auth(request(app).get('/api/reports?date=2026-10-15'));
    await add(auth, '2026-10-15', 'after_dinner', 200);
    const res = await auth(request(app).get('/api/reports?date=2026-10-15'));
    expect(res.body.data.daily.stats.count).toBe(2);
  });
});

describe('GET /api/reports/trend', () => {
  test('returns the month’s points and time-in-range counts', async () => {
    const { auth } = await signUp();
    await add(auth, '2026-09-01', 'morning_fasting', 65);
    await add(auth, '2026-09-02', 'after_lunch', 200);
    await add(auth, '2026-09-02', 'after_dinner', 121);
    await add(auth, '2026-10-01', 'after_dinner', 150);

    const res = await auth(request(app).get('/api/reports/trend?month=2026-09'));
    expect(res.body.data.range).toEqual({ from: '2026-09-01', to: '2026-09-30' });
    expect(res.body.data.points).toHaveLength(3);
    expect(res.body.data.bands).toEqual({ low: 1, in_range: 1, high: 1 });
  });
});
