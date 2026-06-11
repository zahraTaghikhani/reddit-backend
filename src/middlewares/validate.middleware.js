const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

function validate(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err.name === 'ZodError') {
        const firstError = err.errors[0];

        const message =
          firstError.code === 'unrecognized_keys'
            ? `Unexpected field(s): ${firstError.keys.join(', ')}`
            : firstError.message;

        return next(new AppError(ERROR_CODES.VALIDATION_FAILED, message));
      }

      next(err);
    }
  };
}

module.exports = validate;
