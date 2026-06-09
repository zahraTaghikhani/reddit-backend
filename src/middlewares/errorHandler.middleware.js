const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');
const errorMap = require('../errors/errorMap');

function globalErrorHandler(err, req, res, next) {
  if (err.name === 'CastError') {
    err = new AppError(ERROR_CODES.INVALID_RESOURCE_ID, 'Invalid resource id');
  }

  if (!(err instanceof AppError)) {
    req.log.error({
      requestId: req.id,
      err,
    });

    return res.status(500).json({
      success: false,
      data: null,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Internal server error',
      },
    });
  }

  if (!errorMap[err.errorCode]) {
    req.log.error({
      requestId: req.id,
      errorCode: err.errorCode,
      message: err.message,
    });

    return res.status(500).json({
      success: false,
      data: null,
      error: {
        code: ERROR_CODES.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
      },
    });
  }

  req.log.warn({
    requestId: req.id,
    statusCode: err.statusCode,
    errorCode: err.errorCode,
    message: err.message,
  });

  return res.status(err.statusCode).json({
    success: false,
    data: null,
    error: {
      code: err.errorCode,
      message: err.message,
    },
  });
}

module.exports = globalErrorHandler;
