const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

const validate = (schemas) => {
  return (req, res, next) => {
    for (const source of ['body', 'query', 'params', 'headers']) {
      const schema = schemas[source];

      if (!schema) continue;

      const result = schema.safeParse(req[source]);

      if (!result.success) {
        const details = result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }));

        return next(new AppError(ERROR_CODES.VALIDATION_FAILED, null, details));
      }

      req[source] = result.data;
    }

    next();
  };
};

module.exports = validate;
