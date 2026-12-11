const { ZodError } = require('zod');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

/**
 * Single place that shapes every error response:
 *   { error: { message, field?, fields? } }
 * `message` is the first problem (for a banner); `fields` maps each invalid field to its message
 * so the UI can show errors inline.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fields[key]) fields[key] = issue.message;
    }
    const [field, message] = Object.entries(fields)[0];
    return res.status(400).json({ error: { message, field, fields } });
  }

  if (err instanceof AppError) {
    const body = { message: err.message };
    if (err.field) {
      body.field = err.field;
      body.fields = { [err.field]: err.message };
    }
    return res.status(err.status).json({ error: body });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body is not valid JSON.' } });
  }

  (req.log || logger).error({ err }, 'unhandled error');
  return res.status(500).json({ error: { message: 'Something went wrong on our side. Please try again.' } });
}

function notFound(req, res) {
  res.status(404).json({ error: { message: `Route ${req.method} ${req.originalUrl} not found.` } });
}

module.exports = { errorHandler, notFound };
