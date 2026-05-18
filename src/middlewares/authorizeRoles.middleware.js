const AppError = require('../errors/AppError');

module.exports = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError('FORBIDDEN', 'Access denied', 403);
    }

    next();
  };
};
