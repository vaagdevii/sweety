/**
 * Validate request parts with zod schemas, e.g. validate({ body: createSchema, query: listSchema }).
 * Parsed (coerced, trimmed) values are exposed on `req.valid` — Express 5 makes `req.query` read-only.
 * A ZodError is passed to the error handler, which formats it.
 */
const validate = (schemas) => (req, _res, next) => {
  req.valid = req.valid || {};
  for (const part of ['params', 'query', 'body']) {
    if (schemas[part]) req.valid[part] = schemas[part].parse(req[part] ?? {});
  }
  next();
};

module.exports = validate;
