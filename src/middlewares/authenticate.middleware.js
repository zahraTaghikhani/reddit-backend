require('dotenv').config();

const AppError = require('../errors/AppError');
const ERROR_CODES = require('../errors/errorCodes');

const jwtUtil = require('../shared/security/jwt.util');
const logger = require('../utils/logger');
const { findUserById } = require('../modules/users/user.query');

const Session = require('../modules/auth/session.model');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError(ERROR_CODES.AUTH_REQUIRED));
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      logger.warn('Access token missing after Bearer', {
        path: req.path,
        ip: req.ip,
      });

      return next(new AppError(ERROR_CODES.TOKEN_INVALID));
    }

    const decoded = jwtUtil.verifyAccessToken(token);

    const userId = decoded?.sub;
    const sessionId = decoded?.sid;

    if (!userId || !sessionId) {
      logger.warn('Invalid access token payload', {
        sub: decoded?.sub,
        sid: decoded?.sid,
      });

      return next(new AppError(ERROR_CODES.TOKEN_INVALID));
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

      return next(new AppError(ERROR_CODES.SESSION_NOT_FOUND));
    }

    if (session.expiresAt && session.expiresAt.getTime() <= Date.now()) {
      logger.warn('Session expired', {
        userId,
        sessionId,
        expiresAt: session.expiresAt,
      });

      return next(new AppError(ERROR_CODES.SESSION_EXPIRED));
    }

    const user = await findUserById(userId);

    if (!user) {
      logger.warn('Authenticated user not found', {
        userId,
        sessionId,
      });

      return next(
        new AppError(
          ERROR_CODES.USER_NOT_FOUND,
          'Your account is no longer available.',
        ),
      );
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
      return next(new AppError(ERROR_CODES.TOKEN_EXPIRED));
    }

    if (err.name === 'JsonWebTokenError') {
      return next(new AppError(ERROR_CODES.TOKEN_INVALID));
    }

    return next(new AppError(ERROR_CODES.AUTH_REQUIRED));
  }
};

module.exports = authMiddleware;
