const readings = require('./readings.service');

const list = async (req, res) => res.json(await readings.list(req.user.id, req.valid.query));
const get = async (req, res) => res.json({ data: await readings.get(req.user.id, req.valid.params.id) });
const create = async (req, res) => res.status(201).json({ data: await readings.create(req.user.id, req.valid.body) });
const update = async (req, res) =>
  res.json({ data: await readings.update(req.user.id, req.valid.params.id, req.valid.body) });
const remove = async (req, res) => {
  await readings.remove(req.user.id, req.valid.params.id);
  res.status(204).end();
};

module.exports = { list, get, create, update, remove };
