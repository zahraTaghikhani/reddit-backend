const env = require('./env.config');
const ms = require('ms');

const authConfig = {
  maxSessions: Number(process.env.MAX_SESSIONS ?? 25),
  maxLoginAttempts: Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5),
  lockTimeMs: Number(process.env.LOCK_TIME_MS ?? 15 * 60 * 1000),
  refreshTokenTtlMs: ms(process.env.REFRESH_TOKEN_TTL || '30d'),

  refreshCookie: {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  },
};

module.exports = Object.freeze(authConfig);
