const ERROR_MAP = require('./errorMap');

class AppError extends Error {
  constructor(code, messageOverride = null, details = null) {
    const errorDefinition = ERROR_MAP[code];

    super(messageOverride || errorDefinition.message);

    this.code = code;
    this.statusCode = errorDefinition.statusCode;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
