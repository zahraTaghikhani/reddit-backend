const logger = require('../utils/logger');

function globalErrorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    req.log.error(err);
  } else {
    req.log.warn({
      requestId: req.id,
      statusCode,
      code: err.code,
      message: err.message,
    });
  }
  res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal server error',
    },
  });
}

module.exports = globalErrorHandler;
