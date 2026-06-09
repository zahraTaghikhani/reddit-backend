const errorMap = require('./errorMap');

class AppError extends Error {
  constructor(errorCode, message) {
    super(message);

    this.errorCode = errorCode;
    this.statusCode = errorMap[errorCode];

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
