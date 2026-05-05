const AppError = require('../errors/AppError');

function validate(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err.name === 'ZodError') {
        return next(
          new AppError(
            'VALIDATION_ERROR',
            err.errors.map((e) => e.message).join(', '),
            400,
          ),
        );
      }

      next(err);
    }
  };
}

module.exports = validate;
