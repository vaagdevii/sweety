const { app, request, pool, resetDb, signUp } = require('../helpers');

beforeEach(resetDb);
afterAll(() => pool.end());

async function makeDoctor(email = 'dr.iyer@example.com') {
  const { user } = await signUp({ name: 'Dr. Meera Iyer', email });
  await pool.query("UPDATE users SET role = 'doctor' WHERE id = $1", [user.id]);
  const { body } = await request(app).post('/api/auth/login').send({ email, password: 'Secret123' });
  return { user, auth: (req) => req.set('Authorization', `Bearer ${body.token}`) };
}

const share = (patient, email) => patient.auth(request(app).post('/api/sharing').send({ email }));

describe('patient shares reports with a doctor', () => {
  test('sharing by email gives the doctor read-only access', async () => {
    const doctor = await makeDoctor();
    const patient = await signUp({ name: 'Asha' });

    const res = await share(patient, 'DR.IYER@example.com');
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ id: doctor.user.id, name: 'Dr. Meera Iyer', sharedAt: expect.any(String) });

    const list = await patient.auth(request(app).get('/api/sharing'));
    expect(list.body.data.map((d) => d.email)).toEqual(['dr.iyer@example.com']);

    const patients = await doctor.auth(request(app).get('/api/doctor/patients'));
    expect(patients.body.data.map((p) => p.name)).toEqual(['Asha']);
  });

  test('stopping sharing removes access immediately', async () => {
    const doctor = await makeDoctor();
    const patient = await signUp();
    await share(patient, 'dr.iyer@example.com');

    expect((await patient.auth(request(app).delete(`/api/sharing/${doctor.user.id}`))).status).toBe(204);
    const report = await doctor.auth(request(app).get(`/api/doctor/patients/${patient.user.id}/reports`));
    expect(report.status).toBe(404);
    expect((await patient.auth(request(app).delete(`/api/sharing/${doctor.user.id}`))).status).toBe(404);
  });

  test.each([
    ['an unknown email', 'nobody@example.com'],
    ['a patient’s email', 'other.patient@example.com'],
  ])('rejects %s', async (_case, email) => {
    await signUp({ email: 'other.patient@example.com' });
    const patient = await signUp();
    const res = await share(patient, email);
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/couldn’t find a doctor/);
  });

  test('sharing twice says the doctor already has access', async () => {
    await makeDoctor();
    const patient = await signUp();
    await share(patient, 'dr.iyer@example.com');
    const again = await share(patient, 'dr.iyer@example.com');
    expect(again.status).toBe(409);
    expect(again.body.error).toMatchObject({ field: 'email', message: 'Dr. Meera Iyer can already see your reports.' });
  });

  test('only patients manage sharing', async () => {
    const doctor = await makeDoctor();
    expect((await doctor.auth(request(app).get('/api/sharing'))).status).toBe(403);
    expect((await request(app).get('/api/sharing')).status).toBe(401);
  });
});
