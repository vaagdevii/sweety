const { redis } = require('./redis');
const { createReportCache } = require('./reportCache');

module.exports = { reportCache: createReportCache(redis) };
