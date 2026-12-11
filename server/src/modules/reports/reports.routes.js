const { Router } = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { reportQuerySchema, trendQuerySchema } = require('./reports.schema');
const reports = require('./reports.service');

const router = Router();
router.use(requireAuth, requireRole('patient'));

// GET /api/reports?date=YYYY-MM-DD → daily, month-to-date and monthly reports
router.get('/', validate({ query: reportQuerySchema }), async (req, res) => {
  res.json({ data: await reports.getReport(req.user.id, req.valid.query.date) });
});

// GET /api/reports/trend?month=YYYY-MM → chart points + time-in-range counts
router.get('/trend', validate({ query: trendQuerySchema }), async (req, res) => {
  res.json({ data: await reports.getTrend(req.user.id, req.valid.query.month) });
});

// GET /api/reports/insights?date= → estimated A1c, logging streak, days logged
router.get('/insights', validate({ query: reportQuerySchema }), async (req, res) => {
  res.json({ data: await reports.getInsights(req.user.id, req.valid.query.date) });
});

module.exports = router;
