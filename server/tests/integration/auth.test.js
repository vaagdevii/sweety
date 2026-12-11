const { app, request, pool, resetDb, signUp } = require('../helpers');

beforeEach(resetDb);
afterAll(() => pool.end());

describe('POST /api/auth/register', () => {
  test('creates a patient, returns a token and stores only a bcrypt hash', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'Asha@Example.com', password: 'Secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@example.com', role: 'patient' });
    expect(res.body.user).not.toHaveProperty('password_hash');

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', ['asha@example.com']);
    expect(rows[0].password_hash).not.toBe('Secret123');
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  test('rejects a duplicate email regardless of case', async () => {
    await signUp({ email: 'dup@example.com' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email: 'DUP@example.com', password: 'Secret123' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ field: 'email', message: 'An account with this email already exists.' });
  });

  test('returns field errors for invalid input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields)).toEqual(['name', 'email', 'password']);
  });
});

describe('POST /api/auth/login', () => {
  test('logs in with correct credentials', async () => {
    await signUp({ email: 'login@example.com' });
    const res = await request(app).post('/api/auth/login').send({ email: 'login@example.com', password: 'Secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  test.each([
    ['wrong password', 'login@example.com', 'Wrong1234'],
    ['unknown email', 'ghost@example.com', 'Secret123'],
  ])('rejects %s with the same generic message', async (_case, email, password) => {
    await signUp({ email: 'login@example.com' });
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Incorrect email or password.');
  });
});

describe('GET /api/auth/me', () => {
  test('requires a token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  test('returns the current user', async () => {
    const { auth, user } = await signUp();
    const res = await auth(request(app).get('/api/auth/me'));
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });
});
