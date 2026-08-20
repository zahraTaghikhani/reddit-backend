const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const authConfig = require('../../config/auth.config');

function checkAccountLock(user) {
  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new AppError(
      ERROR_CODES.ACCOUNT_LOCKED,
      'Account is temporarily locked due to too many failed login attempts.',
      429,
    );
  }
}

async function registerFailedLogin(user) {
  user.failedLoginAttempts += 1;

  if (user.failedLoginAttempts >= authConfig.maxLoginAttempts) {
    user.lockUntil = new Date(Date.now() + authConfig.lockTimeMs);
  }

  await user.save();
}

function resetLoginAttempts(user) {
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
}

function getRefreshTokenExpiry() {
  return new Date(Date.now() + authConfig.refreshTokenTtlMs);
}

module.exports = {
  checkAccountLock,
  registerFailedLogin,
  resetLoginAttempts,
  getRefreshTokenExpiry,
};
