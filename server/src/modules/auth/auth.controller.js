const auth = require('./auth.service');

const register = async (req, res) => res.status(201).json(await auth.register(req.valid.body));
const login = async (req, res) => res.json(await auth.login(req.valid.body));
const me = async (req, res) => res.json({ user: await auth.me(req.user.id) });

module.exports = { register, login, me };
