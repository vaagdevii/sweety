const { Router } = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { createSchema, updateSchema, listQuerySchema, idParamSchema } = require('./readings.schema');
const controller = require('./readings.controller');

const router = Router();
router.use(requireAuth, requireRole('patient'));

router.get('/', validate({ query: listQuerySchema }), controller.list);
router.post('/', validate({ body: createSchema }), controller.create);
router.get('/:id', validate({ params: idParamSchema }), controller.get);
router.patch('/:id', validate({ params: idParamSchema, body: updateSchema }), controller.update);
router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

module.exports = router;
