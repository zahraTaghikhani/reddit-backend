require('dotenv').config();

const AppError = require('../errors/AppError');

const jwtUtil = require('../shared/security/jwt.util');
const logger = require('../utils/logger');

const Session = require('../modules/auth/session.model');
const User = require('../modules/users/user.model');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(
        new AppError('AUTH_REQUIRED', 'Authentication required', 401),
      );
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      logger.warn('Access token missing after Bearer', {
        path: req.path,
        ip: req.ip,
      });

      return next(
        new AppError('INVALID_ACCESS_TOKEN', 'Invalid access token', 401),
      );
    }

    const decoded = jwtUtil.verifyAccessToken(token);

    const userId = decoded?.sub;
    const sessionId = decoded?.sid;

    if (!userId || !sessionId) {
      logger.warn('Invalid access token payload', {
        sub: decoded?.sub,
        sid: decoded?.sid,
      });

      return next(
        new AppError('INVALID_ACCESS_TOKEN', 'Invalid access token', 401),
      );
    }

    const session = await Session.findOne({
      sessionId,
      userId,
    })
      .select('sessionId userId expiresAt')
      .lean();

    if (!session) {
      logger.warn('Session validation failed', {
        userId,
        sessionId,
        reason: 'missing',
      });

      return next(new AppError('SESSION_NOT_FOUND', 'Session not found', 401));
    }

    if (session.expiresAt && session.expiresAt.getTime() <= Date.now()) {
      logger.warn('Session expired', {
        userId,
        sessionId,
        expiresAt: session.expiresAt,
      });

      return next(new AppError('SESSION_EXPIRED', 'Session expired', 401));
    }

    const user = await User.findOne({
      _id: userId,
      isSuspended: false,
    })
      .select('_id role')
      .lean();

    if (!user) {
      logger.warn('User validation failed', {
        userId,
        sessionId,
        reason: 'missing_or_inactive',
      });

      return next(new AppError('USER_NOT_ACTIVE', 'User not active', 401));
    }

    req.user = {
      sub: String(user._id),
      role: user.role,
      sessionId,
    };

    return next();
  } catch (err) {
    logger.warn('Authentication middleware failed', {
      type: err.name,
      message: err.message,
      path: req.path,
    });

    if (err.name === 'TokenExpiredError') {
      return next(new AppError('TOKEN_EXPIRED', 'Access token expired', 401));
    }

    if (err.name === 'JsonWebTokenError') {
      return next(
        new AppError('INVALID_ACCESS_TOKEN', 'Invalid access token', 401),
      );
    }

    return next(
      new AppError('AUTHENTICATION_FAILED', 'Authentication required', 401),
    );
  }
};

module.exports = authMiddleware;
