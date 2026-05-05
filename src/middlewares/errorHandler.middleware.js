const logger = require('../utils/logger');

function globalErrorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  logger.error({
    requestId: req.id,
    statusCode,
    code: err.code || 'INTERNAL_ERROR',
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });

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
