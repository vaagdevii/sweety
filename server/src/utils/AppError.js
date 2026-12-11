/** An expected, user-facing error. The error handler turns it into `{ error: { message, field } }`. */
class AppError extends Error {
  constructor(status, message, { field, code } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.field = field;
    this.code = code;
  }

  static badRequest(message, field) { return new AppError(400, message, { field }); }
  static unauthorized(message = 'Please log in to continue.') { return new AppError(401, message); }
  static forbidden(message = 'You do not have access to this resource.') { return new AppError(403, message); }
  static notFound(message = 'Not found.') { return new AppError(404, message); }
  static conflict(message, field) { return new AppError(409, message, { field }); }
}

module.exports = AppError;
