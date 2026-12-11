// Runs once before the whole suite: rebuild the test database schema from the migrations.
require('./setupEnv');

module.exports = async () => {
  const env = require('../src/config/env');
  if (!env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL in server/.env to run the tests.');

  const { pool } = require('../src/config/db');
  const { migrate } = require('../src/db/migrate');
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await migrate({ log: () => {} });
  await pool.end();
};
