const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../../utils/AppError');
const users = require('./auth.repository');

const PG_UNIQUE_VIOLATION = '23505';
const EMAIL_TAKEN = 'An account with this email already exists.';
const BAD_CREDENTIALS = 'Incorrect email or password.';

// Compared against when the email is unknown, so a failed login takes the same time either way
// and response timing cannot reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-placeholder', env.BCRYPT_ROUNDS);

const signToken = (user) =>
  jwt.sign({ role: user.role, name: user.name }, env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: env.JWT_EXPIRES_IN,
  });

const toPublic = ({ password_hash: _omit, ...user }) => user;

async function register({ name, email, password }) {
  if (await users.findByEmail(email)) throw AppError.conflict(EMAIL_TAKEN, 'email');

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  try {
    const user = await users.create({ name, email, passwordHash });
    return { user, token: signToken(user) };
  } catch (err) {
    // Two sign-ups with the same email at the same moment: the unique index decides.
    if (err.code === PG_UNIQUE_VIOLATION) throw AppError.conflict(EMAIL_TAKEN, 'email');
    throw err;
  }
}

async function login({ email, password }) {
  const record = await users.findByEmail(email);
  const ok = await bcrypt.compare(password, record ? record.password_hash : DUMMY_HASH);
  if (!record || !ok) throw AppError.unauthorized(BAD_CREDENTIALS);

  const user = toPublic(record);
  return { user, token: signToken(user) };
}

async function me(userId) {
  const user = await users.findById(userId);
  if (!user) throw AppError.unauthorized();
  return user;
}

module.exports = { register, login, me, signToken };
