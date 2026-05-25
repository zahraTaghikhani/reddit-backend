const AppError = require('../errors/AppError');

function authorizeResourceAccess(
  Model,
  ownerField = 'authorId',
  paramKey = 'id',
) {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[paramKey];

      const resource = await Model.findById(resourceId);

      const resourceName = Model.modelName.toLowerCase();

      if (!resource) {
        return next(
          new AppError('NOT_FOUND', `${Model.modelName} not found`, 404),
        );
      }

      if (resource[ownerField].toString() !== req.user.sub) {
        return next(
          new AppError('FORBIDDEN', `You do not own this ${resourceName}`, 403),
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
