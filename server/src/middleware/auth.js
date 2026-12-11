const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/** Require a valid `Authorization: Bearer <token>` header and expose `req.user = { id, role, name }`. */
function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized();

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role, name: payload.name };
    next();
  } catch {
    throw AppError.unauthorized('Your session has expired. Please log in again.');
  }
}

/** Allow only the given roles; use after requireAuth. */
const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) throw AppError.forbidden();
  next();
};

module.exports = { requireAuth, requireRole };
