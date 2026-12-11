const { app, request, pool, resetDb, signUp } = require('../helpers');
const { estimateA1c, streakFrom } = require('../../src/modules/reports/reports.service');
const { addDays } = require('../../src/utils/dates');
const { SLOT_KEYS } = require('../../src/utils/slots');

beforeEach(resetDb);
afterAll(() => pool.end());

describe('insight helpers', () => {
  test('estimated A1c follows the ADAG formula', () => {
    expect(estimateA1c(154)).toBe(7); // ADAG reference point: 154 mg/dl ≈ 7%
    expect(estimateA1c(126)).toBe(6);
  });

  test('streak counts back from the date, or from yesterday if today is incomplete', () => {
    const days = ['2026-10-15', '2026-10-14', '2026-10-13', '2026-10-11'];
    expect(streakFrom(days, '2026-10-15')).toBe(3);
    expect(streakFrom(days, '2026-10-16')).toBe(3);
    expect(streakFrom(days, '2026-10-12')).toBe(1);
    expect(streakFrom([], '2026-10-15')).toBe(0);
  });
});

describe('GET /api/reports/insights', () => {
  test('withholds the A1c estimate until there are 14 days of data', async () => {
    const { auth } = await signUp();
    await auth(request(app).post('/api/readings').send({ date: '2026-10-15', slot: 'after_lunch', value: 140 }));
    const res = await auth(request(app).get('/api/reports/insights?date=2026-10-15'));
    expect(res.status).toBe(200);
    expect(res.body.data.estimatedA1c).toMatchObject({ value: null, readings: 1, days: 1, minDays: 14 });
  });

  test('estimates A1c, counts the streak and days logged', async () => {
    const { auth } = await signUp();
    const end = '2026-10-15';
    for (let d = 0; d < 14; d += 1) {
      for (const slot of SLOT_KEYS) {
        await auth(request(app).post('/api/readings').send({ date: addDays(end, -d), slot, value: 154 }));
      }
    }
    const { body } = await auth(request(app).get(`/api/reports/insights?date=${end}`));
    expect(body.data.estimatedA1c).toMatchObject({ value: 7, average90: 154, readings: 56, days: 14 });
    expect(body.data.streak.completeDays).toBe(14);
    expect(body.data.logging).toEqual({ daysLogged: 14, ofDays: 30 });
  });
});
