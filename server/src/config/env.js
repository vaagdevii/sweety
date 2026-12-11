const path = require('node:path');
// Load server/.env no matter which directory the process was started from.
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });
const { z } = require('zod');

// Validate configuration once at startup so a missing variable fails fast with a clear message.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  // One origin, or several separated by commas (e.g. the deployed site and local development).
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  TEST_DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  APP_TIMEZONE: z.string().default('Asia/Kolkata'),
  REDIS_URL: z.string().optional(),
  // Number of reverse proxies in front of the API (Render, nginx). Lets rate limiting see real client IPs.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Invalid environment configuration:\n${details}`);
}

const env = parsed.data;
const isTest = env.NODE_ENV === 'test';

module.exports = {
  ...env,
  isTest,
  databaseUrl: isTest ? env.TEST_DATABASE_URL || env.DATABASE_URL : env.DATABASE_URL,
  redisUrl: env.REDIS_URL || null,
  clientOrigins: env.CLIENT_ORIGIN.split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean),
};
