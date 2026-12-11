const pino = require('pino');
const env = require('../config/env');

const logger = pino({
  level: env.isTest ? 'silent' : 'info',
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
  redact: ['req.headers.authorization', '*.password', '*.password_hash'],
});

module.exports = logger;
