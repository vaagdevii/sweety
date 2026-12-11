const { app, request, pool, resetDb, signUp } = require('../helpers');

beforeEach(resetDb);
afterAll(() => pool.end());

/** Doctors are provisioned by an admin/seed, not via sign-up: promote a user and log in again. */
async function makeDoctor() {
  const { user } = await signUp({ name: 'Dr. Who', email: 'doctor@example.com' });
  await pool.query("UPDATE users SET role = 'doctor' WHERE id = $1", [user.id]);
  const { body } = await request(app).post('/api/auth/login').send({ email: 'doctor@example.com', password: 'Secret123' });
  return { user, auth: (req) => req.set('Authorization', `Bearer ${body.token}`) };
}

const assign = (doctorId, patientId) =>
  pool.query('INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2)', [doctorId, patientId]);

describe('doctor role', () => {
  test('lists assigned patients with their latest reading', async () => {
    const doctor = await makeDoctor();
    const patient = await signUp({ name: 'Asha' });
    await signUp({ name: 'Not Assigned' });
    await assign(doctor.user.id, patient.user.id);
    await patient.auth(request(app).post('/api/readings').send({ date: '2026-10-15', slot: 'after_lunch', value: 142 }));

    const res = await doctor.auth(request(app).get('/api/doctor/patients'));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      expect.objectContaining({ name: 'Asha', lastReadingDate: '2026-10-15', lastReadingValue: 142 }),
    ]);
  });

  test("can read an assigned patient's report, but not anyone else's", async () => {
    const doctor = await makeDoctor();
    const mine = await signUp();
    const other = await signUp();
    await assign(doctor.user.id, mine.user.id);
    await mine.auth(request(app).post('/api/readings').send({ date: '2026-10-15', slot: 'after_lunch', value: 142 }));

    const ok = await doctor.auth(request(app).get(`/api/doctor/patients/${mine.user.id}/reports?date=2026-10-15`));
    expect(ok.status).toBe(200);
    expect(ok.body.data.daily.stats.highest).toBe(142);

    const denied = await doctor.auth(request(app).get(`/api/doctor/patients/${other.user.id}/reports`));
    expect(denied.status).toBe(404);
  });

  test('roles are enforced in both directions', async () => {
    const doctor = await makeDoctor();
    const patient = await signUp();
    expect((await patient.auth(request(app).get('/api/doctor/patients'))).status).toBe(403);
    expect((await doctor.auth(request(app).get('/api/readings'))).status).toBe(403);
  });
});
