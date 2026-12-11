/**
 * Demo data: two patients with realistic readings and a doctor assigned to both.
 * Safe to re-run: the demo accounts are deleted and recreated each time.
 *
 *   Patient  demo@sweety.app    / Demo@1234   (about 75 days of readings)
 *   Patient  rohan@sweety.app   / Demo@1234   (about 40 days, runs higher)
 *   Doctor   doctor@sweety.app  / Doctor@1234
 */
const bcrypt = require('bcrypt');
const env = require('../config/env');
const { pool, withTransaction } = require('../config/db');
const { todayIn, addDays } = require('../utils/dates');
const { SLOT_KEYS } = require('../utils/slots');

const ACCOUNTS = [
  { key: 'asha', name: 'Asha Verma', email: 'demo@sweety.app', password: 'Demo@1234', role: 'patient', days: 75, offset: 0 },
  { key: 'rohan', name: 'Rohan Mehta', email: 'rohan@sweety.app', password: 'Demo@1234', role: 'patient', days: 40, offset: 18 },
  { key: 'doctor', name: 'Dr. Meera Iyer', email: 'doctor@sweety.app', password: 'Doctor@1234', role: 'doctor' },
];

/** Small deterministic PRNG so every seed run produces the same demo data. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plausible value for a slot: fasting lower, after meals higher, with occasional highs and lows. */
function valueFor(slot, rand, offset) {
  const between = (lo, hi) => Math.round(lo + rand() * (hi - lo));
  const roll = rand();
  if (roll < 0.03) return between(58, 69); // low
  if (roll < 0.1) return between(195, 265) + offset; // high spike
  const base = slot === 'morning_fasting' ? between(86, 124) : between(118, 176);
  return Math.min(600, base + offset);
}

function readingsFor(userId, { days, offset }, today, rand) {
  const rows = [];
  for (let d = days - 1; d >= 0; d -= 1) {
    const date = addDays(today, -d);
    if (d > 0 && rand() < 0.06) continue; // the odd missed day
    // Today: only the morning so far, so the dashboard shows open slots. Other days: 3–4 readings.
    const slots = d === 0 ? SLOT_KEYS.slice(0, 2) : SLOT_KEYS.filter(() => rand() > 0.12);
    for (const slot of slots) rows.push([userId, date, slot, valueFor(slot, rand, offset)]);
  }
  return rows;
}

async function seed() {
  const today = todayIn(env.APP_TIMEZONE);
  const rand = mulberry32(2026);

  await withTransaction(async (db) => {
    await db.query('DELETE FROM users WHERE lower(email) = ANY($1)', [ACCOUNTS.map((a) => a.email)]);

    const ids = {};
    for (const a of ACCOUNTS) {
      const hash = await bcrypt.hash(a.password, env.BCRYPT_ROUNDS);
      const { rows } = await db.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
        [a.name, a.email, hash, a.role],
      );
      ids[a.key] = rows[0].id;
    }

    const readings = ACCOUNTS.filter((a) => a.role === 'patient').flatMap((a) => readingsFor(ids[a.key], a, today, rand));
    // One bulk insert instead of hundreds of round trips.
    await db.query(
      `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
       SELECT * FROM unnest($1::int[], $2::date[], $3::reading_slot[], $4::smallint[])`,
      [0, 1, 2, 3].map((i) => readings.map((r) => r[i])),
    );

    await db.query('INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2), ($1, $3)', [
      ids.doctor,
      ids.asha,
      ids.rohan,
    ]);

    console.log(`Seeded ${readings.length} readings for 2 patients and 1 doctor.`);
  });

  console.log('\nDemo logins:');
  for (const a of ACCOUNTS) console.log(`  ${a.role.padEnd(8)} ${a.email.padEnd(20)} ${a.password}`);
}

seed()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
