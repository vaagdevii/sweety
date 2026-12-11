const { app, request, pool, resetDb, signUp } = require('../helpers');
const { runDailyReminder } = require('../../src/jobs/reminder.job');
const { SLOT_KEYS } = require('../../src/utils/slots');

beforeEach(resetDb);
afterAll(() => pool.end());

const DATE = '2026-10-15';

test('logs patients with fewer than 4 readings, once per day', async () => {
  const complete = await signUp({ name: 'Complete' });
  const partial = await signUp({ name: 'Partial' });
  const none = await signUp({ name: 'None' });
  const doctor = await signUp({ name: 'Doctor' });
  await pool.query("UPDATE users SET role = 'doctor' WHERE id = $1", [doctor.user.id]);

  for (const slot of SLOT_KEYS) {
    await complete.auth(request(app).post('/api/readings').send({ date: DATE, slot, value: 110 }));
  }
  await partial.auth(request(app).post('/api/readings').send({ date: DATE, slot: 'after_lunch', value: 130 }));

  const first = await runDailyReminder(DATE);
  expect(first.sort((a, b) => a.userId - b.userId)).toEqual([
    { userId: partial.user.id, readingsCount: 1 },
    { userId: none.user.id, readingsCount: 0 },
  ]);

  // Running again (retry / duplicate job) writes nothing new.
  expect(await runDailyReminder(DATE)).toEqual([]);
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM reminder_logs');
  expect(rows[0].n).toBe(2);
});
