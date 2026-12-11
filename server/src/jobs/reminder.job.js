const { query } = require('../config/db');
const { MAX_READINGS_PER_DAY } = require('../utils/slots');

/**
 * Daily reminder log: record every patient with fewer than 4 readings on `date`.
 * One set-based statement; the UNIQUE (user_id, log_date) constraint + ON CONFLICT DO NOTHING
 * make it idempotent, so a retried or duplicated job never writes twice.
 */
async function runDailyReminder(date) {
  const { rows } = await query(
    `INSERT INTO reminder_logs (user_id, log_date, readings_count)
     SELECT u.id, $1::date, COUNT(r.id)
       FROM users u
       LEFT JOIN readings r ON r.user_id = u.id AND r.reading_date = $1::date
      WHERE u.role = 'patient'
      GROUP BY u.id
     HAVING COUNT(r.id) < $2
     ON CONFLICT (user_id, log_date) DO NOTHING
     RETURNING user_id AS "userId", readings_count AS "readingsCount"`,
    [date, MAX_READINGS_PER_DAY],
  );
  return rows;
}

module.exports = { runDailyReminder };
