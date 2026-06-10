const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

function authorizeResourceAccess(
  Model,
  ownerField,
  paramKey = 'id',
  lookupField = '_id',
) {
  return async (req, res, next) => {
    try {
      const lookupValue =
        typeof req.params[paramKey] === 'string'
          ? req.params[paramKey].toLowerCase()
          : req.params[paramKey];

      const resource = await Model.findOne({
        [lookupField]: lookupValue,
      });

      const resourceName = Model.modelName.toLowerCase();

      if (!resource) {
        return next(
          new AppError(ERROR_CODES.NOT_FOUND, `${Model.modelName} not found`),
        );
      }

      if (resource[ownerField].toString() !== req.user.sub) {
        return next(
          new AppError(
            ERROR_CODES.FORBIDDEN,
            `You do not own this ${resourceName}`,
          ),
        );
      }

      req.resource = resource;

      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = authorizeResourceAccess;
