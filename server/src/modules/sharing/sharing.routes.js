const { Router } = require('express');
const { z } = require('zod');
const validate = require('../../middleware/validate');
const { requireAuth, requireRole } = require('../../middleware/auth');
const sharing = require('./sharing.service');

const shareSchema = z.object({
  email: z
    .string({ error: 'Please enter your doctor’s email.' })
    .trim()
    .toLowerCase()
    .min(1, 'Please enter your doctor’s email.')
    .pipe(z.email('Please enter a valid email address.')),
});
const doctorParams = z.object({ doctorId: z.coerce.number().int().positive('Invalid doctor id.') });

const router = Router();
router.use(requireAuth, requireRole('patient'));

// GET /api/sharing → doctors who can see my reports
router.get('/', async (req, res) => {
  res.json({ data: await sharing.listDoctors(req.user.id) });
});

// POST /api/sharing { email } → give a doctor read-only access
router.post('/', validate({ body: shareSchema }), async (req, res) => {
  res.status(201).json({ data: await sharing.shareWith(req.user.id, req.valid.body.email) });
});

// DELETE /api/sharing/:doctorId → take access away
router.delete('/:doctorId', validate({ params: doctorParams }), async (req, res) => {
  await sharing.stopSharing(req.user.id, req.valid.params.doctorId);
  res.status(204).end();
});

module.exports = router;
