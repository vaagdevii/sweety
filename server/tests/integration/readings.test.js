const { app, request, pool, resetDb, signUp, today, daysAgo } = require('../helpers');
const { addDays } = require('../../src/utils/dates');
const { SLOT_KEYS } = require('../../src/utils/slots');

beforeEach(resetDb);
afterAll(() => pool.end());

const post = (auth, body) => auth(request(app).post('/api/readings').send(body));

describe('creating readings', () => {
  test('creates a reading', async () => {
    const { auth } = await signUp();
    const res = await post(auth, { date: today(), slot: 'morning_fasting', value: 98 });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ date: today(), slot: 'morning_fasting', value: 98 });
  });

  test.each([
    [{ slot: 'after_lunch' }, 'Please enter a glucose value.'],
    [{ slot: 'after_lunch', value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
    [{ slot: 'after_lunch', value: 99.5 }, 'Value must be between 40 and 600 mg/dl.'],
  ])('rejects %o', async (body, message) => {
    const { auth } = await signUp();
    const res = await post(auth, { date: today(), ...body });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ field: 'value', message });
  });

  test('rejects a future date', async () => {
    const { auth } = await signUp();
    const res = await post(auth, { date: addDays(today(), 1), slot: 'after_lunch', value: 120 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ field: 'date', message: 'Date cannot be in the future.' });
  });

  test('allows only one reading per slot per day', async () => {
    const { auth } = await signUp();
    await post(auth, { date: daysAgo(1), slot: 'after_lunch', value: 140 });
    const res = await post(auth, { date: daysAgo(1), slot: 'after_lunch', value: 150 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ field: 'slot', message: 'You already have an After lunch reading for this date.' });
  });

  test('allows at most 4 readings per day', async () => {
    const { auth } = await signUp();
    for (const slot of SLOT_KEYS) await post(auth, { date: daysAgo(2), slot, value: 110 });
    const res = await post(auth, { date: daysAgo(2), slot: 'after_dinner', value: 120 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('You can add only 4 readings per day.');
  });

  test('requires authentication', async () => {
    const res = await request(app).post('/api/readings').send({ date: today(), slot: 'after_lunch', value: 120 });
    expect(res.status).toBe(401);
  });
});

describe('editing and deleting', () => {
  test('edits a reading, but not into a slot that is already taken', async () => {
    const { auth } = await signUp();
    await post(auth, { date: daysAgo(1), slot: 'morning_fasting', value: 95 });
    const { body } = await post(auth, { date: daysAgo(1), slot: 'after_breakfast', value: 170 });

    const ok = await auth(request(app).patch(`/api/readings/${body.data.id}`).send({ value: 165 }));
    expect(ok.status).toBe(200);
    expect(ok.body.data.value).toBe(165);

    const clash = await auth(request(app).patch(`/api/readings/${body.data.id}`).send({ slot: 'morning_fasting' }));
    expect(clash.status).toBe(400);
    expect(clash.body.error.message).toBe('You already have a Morning (fasting) reading for this date.');
  });

  test('deletes a reading', async () => {
    const { auth } = await signUp();
    const { body } = await post(auth, { date: today(), slot: 'after_dinner', value: 130 });
    expect((await auth(request(app).delete(`/api/readings/${body.data.id}`))).status).toBe(204);
    expect((await auth(request(app).get(`/api/readings/${body.data.id}`))).status).toBe(404);
  });
});

describe('data isolation', () => {
  test("a user can never see or change another user's readings", async () => {
    const alice = await signUp();
    const bob = await signUp();
    const { body } = await post(alice.auth, { date: today(), slot: 'after_lunch', value: 150 });
    const id = body.data.id;

    expect((await bob.auth(request(app).get(`/api/readings/${id}`))).status).toBe(404);
    expect((await bob.auth(request(app).patch(`/api/readings/${id}`).send({ value: 99 }))).status).toBe(404);
    expect((await bob.auth(request(app).delete(`/api/readings/${id}`))).status).toBe(404);

    const list = await bob.auth(request(app).get('/api/readings'));
    expect(list.body.data).toEqual([]);
  });
});

describe('GET /api/readings pagination', () => {
  test('pages newest-first with totals in meta', async () => {
    const { auth } = await signUp();
    for (let d = 0; d < 3; d += 1) {
      for (const slot of SLOT_KEYS) await post(auth, { date: daysAgo(d), slot, value: 100 + d });
    }

    const page1 = await auth(request(app).get('/api/readings?page=1&limit=5'));
    expect(page1.body.meta).toEqual({ page: 1, limit: 5, total: 12, pages: 3 });
    expect(page1.body.data).toHaveLength(5);
    expect(page1.body.data[0]).toMatchObject({ date: today(), slot: 'morning_fasting' });

    const page3 = await auth(request(app).get('/api/readings?page=3&limit=5'));
    expect(page3.body.data).toHaveLength(2);

    const past = await auth(request(app).get('/api/readings?page=9&limit=5'));
    expect(past.body).toEqual({ data: [], meta: { page: 9, limit: 5, total: 12, pages: 3 } });
  });

  test('filters by a single date', async () => {
    const { auth } = await signUp();
    await post(auth, { date: today(), slot: 'after_lunch', value: 140 });
    await post(auth, { date: daysAgo(1), slot: 'after_lunch', value: 150 });
    const res = await auth(request(app).get(`/api/readings?date=${today()}`));
    expect(res.body.data.map((r) => r.value)).toEqual([140]);
  });
});
