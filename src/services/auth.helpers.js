const crypto = require('crypto');
const AppError = require('../errors/AppError');

const authConfig = require('../config/auth.config');

function checkAccountLock(user) {
  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new AppError(
      'ACCOUNT_LOCKED',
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

function addSession(user, refreshTokenHash) {
  const sessionId = crypto.randomUUID();

  // enforce session count limit
  user.sessions.sort((a, b) => a.createdAt - b.createdAt);

  if (user.sessions.length >= authConfig.maxSessions) {
    user.sessions.shift(); // remove oldest session
  }

  user.sessions.push({
    sessionId,
    refreshTokenHash,
  });

  return sessionId;
}

module.exports = {
  checkAccountLock,
  registerFailedLogin,
  resetLoginAttempts,
  addSession,
};
