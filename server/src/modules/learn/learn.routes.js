const { Router } = require('express');
const { z } = require('zod');
const validate = require('../../middleware/validate');
const { requireAuth } = require('../../middleware/auth');
const { TOPICS, getTopic } = require('./learn.service');

const params = z.object({ topic: z.enum(Object.keys(TOPICS), { error: 'Unknown topic.' }) });

const router = Router();

// GET /api/learn/:topic (low | high | glucose) → a MedlinePlus card, or { data: null } if unavailable
router.get('/:topic', requireAuth, validate({ params }), async (req, res) => {
  res.set('Cache-Control', 'private, max-age=3600');
  res.json({ data: await getTopic(req.valid.params.topic) });
});

module.exports = router;
