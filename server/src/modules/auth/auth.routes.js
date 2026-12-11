const { Router } = require('express');
const { rateLimit } = require('express-rate-limit');
const env = require('../../config/env');
const validate = require('../../middleware/validate');
const { requireAuth } = require('../../middleware/auth');
const { registerSchema, loginSchema } = require('./auth.schema');
const controller = require('./auth.controller');

// Slow down password guessing: 20 attempts per 15 minutes per IP (off in tests).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.isTest,
  message: { error: { message: 'Too many attempts. Please wait a few minutes and try again.' } },
});

const router = Router();
router.post('/register', authLimiter, validate({ body: registerSchema }), controller.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), controller.login);
router.get('/me', requireAuth, controller.me);

module.exports = router;
