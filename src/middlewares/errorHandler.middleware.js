const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');
const ERROR_MAP = require('../errors/errorMap');

function globalErrorHandler(err, req, res, next) {
  // Normalize raw errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    req.log.warn(
      {
        requestId: req.id,
        err,
      },
      'Malformed JSON request',
    );

    err = new AppError(ERROR_CODES.VALIDATION_FAILED);
  } else if (err.name === 'CastError') {
    err = new AppError(ERROR_CODES.INVALID_RESOURCE_ID);
  } else if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(({ path, message }) => ({
      field: path,
      message,
    }));

    err = new AppError(ERROR_CODES.VALIDATION_FAILED, null, details);
  }

  // Unexpected programming/system error
  if (!(err instanceof AppError)) {
    req.log.error(
      {
        requestId: req.id,
        err,
      },
      'Unexpected error',
    );

    const internalError = ERROR_MAP[ERROR_CODES.INTERNAL_SERVER_ERROR];

    return res.status(internalError.statusCode).json({
      success: false,
      data: null,
      error: {
        code: ERROR_CODES.INTERNAL_SERVER_ERROR,
        message: internalError.message,
        details: null,
      },
    });
  }

  const errorDefinition = ERROR_MAP[err.code];

  // Unknown application error code
  if (!errorDefinition) {
    req.log.error(
      {
        requestId: req.id,
        statusCode: err.statusCode,
        code: err.code,
        message: err.message,
        details: err.details,
      },
      'Unknown application error',
    );

    const internalError = ERROR_MAP[ERROR_CODES.INTERNAL_SERVER_ERROR];

    return res.status(internalError.statusCode).json({
      success: false,
      data: null,
      error: {
        code: ERROR_CODES.INTERNAL_SERVER_ERROR,
        message: internalError.message,
        details: null,
      },
    });
  }

  // Expected application error
  req.log.warn(
    {
      requestId: req.id,
      statusCode: errorDefinition.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    },
    'Application error',
  );

  return res.status(errorDefinition.statusCode).json({
    success: false,
    data: null,
    error: {
      code: err.code,
      message: err.message,
      details: err.details,
    },
  });
}

module.exports = globalErrorHandler;
