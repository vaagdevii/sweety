const { query } = require('../../config/db');

/** SQL for count / max / min / avg (1 decimal) of the rows matching `condition`. */
const statsColumns = (prefix, condition) => `
  COUNT(*) FILTER (WHERE ${condition})::int                              AS ${prefix}_count,
  MAX(value_mgdl) FILTER (WHERE ${condition})                            AS ${prefix}_max,
  MIN(value_mgdl) FILTER (WHERE ${condition})                            AS ${prefix}_min,
  ROUND(AVG(value_mgdl) FILTER (WHERE ${condition}), 1)::float8          AS ${prefix}_avg`;

/**
 * All three reports in ONE query: a single index range scan over
 * [start of previous month … selected date], with FILTER splitting the rows per report.
 */
async function summary(userId, { daily, monthToDate, monthly }) {
  const { rows } = await query(
    `SELECT
       ${statsColumns('daily', 'reading_date = $2')},
       ${statsColumns('mtd', 'reading_date BETWEEN $3 AND $2')},
       ${statsColumns('monthly', 'reading_date BETWEEN $4 AND $5')}
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $4 AND $2`,
    [userId, daily.to, monthToDate.from, monthly.from, monthly.to],
  );
  return rows[0];
}

async function readingsOn(userId, date) {
  const { rows } = await query(
    `SELECT id, reading_date AS date, slot, value_mgdl AS value
       FROM readings WHERE user_id = $1 AND reading_date = $2 ORDER BY slot`,
    [userId, date],
  );
  return rows;
}

async function readingsBetween(userId, from, to) {
  const { rows } = await query(
    `SELECT reading_date AS date, slot, value_mgdl AS value
       FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
      ORDER BY reading_date, slot`,
    [userId, from, to],
  );
  return rows;
}

/**
 * Figures for the "insights" tiles, from one index range scan over the last 90 days:
 * reading count, distinct days and average (for the estimated A1c), days logged in the last 30.
 */
async function last90Days(userId, date) {
  const { rows } = await query(
    `SELECT COUNT(*)::int                                                  AS readings,
            COUNT(DISTINCT reading_date)::int                              AS days,
            ROUND(AVG(value_mgdl), 1)::float8                              AS average,
            COUNT(DISTINCT reading_date) FILTER (WHERE reading_date > $2::date - 30)::int AS "daysLogged30"
       FROM readings
      WHERE user_id = $1 AND reading_date BETWEEN $2::date - 89 AND $2::date`,
    [userId, date],
  );
  return rows[0];
}

/** Days (newest first, up to a year back) on which all four slots were logged. */
async function completeDays(userId, date) {
  const { rows } = await query(
    `SELECT reading_date AS date
       FROM readings
      WHERE user_id = $1 AND reading_date BETWEEN $2::date - 365 AND $2::date
      GROUP BY reading_date
     HAVING COUNT(*) = 4
      ORDER BY reading_date DESC`,
    [userId, date],
  );
  return rows.map((r) => r.date);
}

module.exports = { summary, readingsOn, readingsBetween, last90Days, completeDays };
