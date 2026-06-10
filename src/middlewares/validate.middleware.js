const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

function validate(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err.name === 'ZodError') {
        return next(
          new AppError(
            ERROR_CODES.VALIDATION_FAILED,
            err.errors[0].message,
            400,
          ),
        );
      }

      next(err);
    }
  };
}

module.exports = validate;
