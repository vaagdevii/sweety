const { query } = require('../../config/db');

// Every query is scoped by user_id, so one user can never touch another user's readings.
const COLUMNS = `id, reading_date AS date, slot, value_mgdl AS value,
  created_at AS "createdAt", updated_at AS "updatedAt"`;

async function findById(userId, id) {
  const { rows } = await query(`SELECT ${COLUMNS} FROM readings WHERE id = $1 AND user_id = $2`, [id, userId]);
  return rows[0] || null;
}

/**
 * How many readings a day already has and whether `slot` is taken — one indexed query.
 * `excludeId` leaves out the reading being edited.
 */
async function dayStats(userId, date, slot, excludeId = null) {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS count, COALESCE(bool_or(slot = $3), false) AS "slotTaken"
       FROM readings
      WHERE user_id = $1 AND reading_date = $2 AND ($4::int IS NULL OR id <> $4)`,
    [userId, date, slot, excludeId],
  );
  return rows[0];
}

/**
 * One page of readings, newest day first, slots in day order. COUNT(*) OVER() returns the
 * total alongside the rows, so pagination needs a single round trip.
 */
async function list(userId, { date, from, to, limit, offset }) {
  const params = [userId];
  const where = ['user_id = $1'];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replace('?', `$${params.length}`));
  };
  if (date) add('reading_date = ?', date);
  if (from) add('reading_date >= ?', from);
  if (to) add('reading_date <= ?', to);

  params.push(limit, offset);
  const { rows } = await query(
    `SELECT ${COLUMNS}, COUNT(*) OVER()::int AS total
       FROM readings
      WHERE ${where.join(' AND ')}
      ORDER BY reading_date DESC, slot ASC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  let total = rows[0]?.total ?? 0;
  if (!rows.length && offset > 0) {
    // Page past the end: rows are empty, so fetch the total separately.
    const count = await query(`SELECT COUNT(*)::int AS total FROM readings WHERE ${where.join(' AND ')}`, params.slice(0, -2));
    total = count.rows[0].total;
  }
  return { items: rows.map(({ total: _t, ...r }) => r), total };
}

async function create(userId, { date, slot, value }) {
  const { rows } = await query(
    `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
  );
  return rows[0];
}

async function update(userId, id, { date, slot, value }) {
  const { rows } = await query(
    `UPDATE readings SET reading_date = $3, slot = $4, value_mgdl = $5, updated_at = now()
      WHERE id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
    [id, userId, date, slot, value],
  );
  return rows[0] || null;
}

async function remove(userId, id) {
  const { rows } = await query('DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id, reading_date AS date', [
    id,
    userId,
  ]);
  return rows[0] || null;
}

module.exports = { findById, dayStats, list, create, update, remove };
