const request = require('supertest');
const { createApp } = require('../src/app');
const { pool } = require('../src/config/db');
const env = require('../src/config/env');
const { todayIn, addDays } = require('../src/utils/dates');

const app = createApp();

const resetDb = () => pool.query('TRUNCATE users, readings, doctor_patients, reminder_logs RESTART IDENTITY CASCADE');

let counter = 0;
/** Register a fresh patient and return `{ user, token, auth }` where `auth` sets the Bearer header. */
async function signUp(overrides = {}) {
  counter += 1;
  const body = { name: 'Test User', email: `user${counter}@example.com`, password: 'Secret123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  if (res.status !== 201) throw new Error(`signUp failed: ${JSON.stringify(res.body)}`);
  const { token, user } = res.body;
  return { user, token, auth: (req) => req.set('Authorization', `Bearer ${token}`) };
}

const today = () => todayIn(env.APP_TIMEZONE);
const daysAgo = (n) => addDays(today(), -n);

module.exports = { app, request, pool, resetDb, signUp, today, daysAgo };
