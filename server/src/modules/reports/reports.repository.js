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

module.exports = { summary, readingsOn, readingsBetween };
