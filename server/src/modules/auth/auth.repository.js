const { query } = require('../../config/db');

const PUBLIC_COLUMNS = 'id, name, email, role, created_at AS "createdAt"';

async function findByEmail(email) {
  // lower(email) matches the users_email_lower_key index.
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE lower(email) = lower($1)`, [email]);
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] || null;
}

async function create({ name, email, passwordHash, role = 'patient' }) {
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role],
  );
  return rows[0];
}

module.exports = { findByEmail, findById, create };
