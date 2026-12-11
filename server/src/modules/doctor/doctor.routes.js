const { Router } = require('express');
const { z } = require('zod');
const validate = require('../../middleware/validate');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { reportQuerySchema, trendQuerySchema } = require('../reports/reports.schema');
const doctor = require('./doctor.service');

const patientParams = z.object({ patientId: z.coerce.number().int().positive('Invalid patient id.') });

const router = Router();
router.use(requireAuth, requireRole('doctor'));

router.get('/patients', async (req, res) => {
  res.json({ data: await doctor.listPatients(req.user.id) });
});

router.get('/patients/:patientId/reports', validate({ params: patientParams, query: reportQuerySchema }), async (req, res) => {
  res.json({ data: await doctor.patientReport(req.user.id, req.valid.params.patientId, req.valid.query.date) });
});

router.get('/patients/:patientId/trend', validate({ params: patientParams, query: trendQuerySchema }), async (req, res) => {
  res.json({ data: await doctor.patientTrend(req.user.id, req.valid.params.patientId, req.valid.query.month) });
});

router.get('/patients/:patientId/insights', validate({ params: patientParams, query: reportQuerySchema }), async (req, res) => {
  res.json({ data: await doctor.patientInsights(req.user.id, req.valid.params.patientId, req.valid.query.date) });
});

module.exports = router;
