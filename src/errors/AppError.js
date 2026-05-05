class AppError extends Error {
  constructor(
    code = 'INTERNAL_ERROR',
    message = 'Internal server error',
    statusCode = 500,
  ) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
