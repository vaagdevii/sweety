const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const pinoHttp = require('pino-http');
const env = require('./config/env');
const { query } = require('./config/db');
const logger = require('./utils/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const readingRoutes = require('./modules/readings/readings.routes');
const reportRoutes = require('./modules/reports/reports.routes');
const doctorRoutes = require('./modules/doctor/doctor.routes');
const learnRoutes = require('./modules/learn/learn.routes');
const sharingRoutes = require('./modules/sharing/sharing.routes');

/** Builds the Express app without listening, so tests can drive it with Supertest. */
function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet());
  app.use(cors({ origin: env.clientOrigins }));
  app.use(compression());
  app.use(express.json({ limit: '10kb' }));
  if (!env.isTest) {
    app.use(
      pinoHttp({
        logger,
        // Docker's health check hits /api/health every 10 s; logging it would bury real traffic.
        autoLogging: { ignore: (req) => req.url === '/api/health' || req.url === '/api/ping' },
        // One compact line per request instead of every header.
        serializers: {
          req: (req) => ({ method: req.method, url: req.url }),
          res: (res) => ({ statusCode: res.statusCode }),
        },
      }),
    );
  }

  // Keep-alive for uptime monitors: answers without touching the database, so pinging it
  // keeps a free-tier server awake without keeping the database awake too.
  app.get('/api/ping', (_req, res) => res.json({ status: 'ok' }));

  app.get('/api/health', async (_req, res) => {
    await query('SELECT 1');
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/readings', readingRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/doctor', doctorRoutes);
  app.use('/api/learn', learnRoutes);
  app.use('/api/sharing', sharingRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
