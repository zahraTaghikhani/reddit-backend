const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

module.exports = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(ERROR_CODES.FORBIDDEN, 'Access denied');
    }

    next();
  };
};
