const authConfig = {
  maxSessions: Number(process.env.MAX_SESSIONS ?? 25),
  maxLoginAttempts: Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5),
  lockTimeMs: Number(process.env.LOCK_TIME_MS ?? 15 * 60 * 1000),

  refreshCookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  },
};

module.exports = Object.freeze(authConfig);
