const crypto = require('crypto');

const User = require('../users/user.model');
const Session = require('./session.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const authUtil = require('./auth.util');
const bcryptUtil = require('../../shared/security/bcrypt.util');
const jwtUtil = require('../../shared/security/jwt.util');
const cryptoUtil = require('../../shared/security/crypto.util');

const {
  findActiveUserById,
  findActiveUserByUsername,
  findUserByUsername,
} = require('../users/user.query');

const { toSafeUser } = require('../users/user.mapper');

async function register({ username, password, displayName, bio, avatarUrl }) {
  const existingUser = await findUserByUsername(username);
  if (existingUser) {
    throw new AppError(
      ERROR_CODES.USER_ALREADY_EXISTS,
      'Username already taken',
    );
  }

  const hashedPassword = await bcryptUtil.hashData(password);

  const user = await User.create({
    username,
    passwordHash: hashedPassword,
    displayName,
    bio,
    avatarUrl,
    lastLoginAt: new Date(),
  });

  const sessionId = crypto.randomUUID();

  const refreshToken = cryptoUtil.generateRefreshToken();
  const refreshTokenHash = cryptoUtil.hashToken(refreshToken);

  await Session.create({
    sessionId,
    userId: user._id,
    refreshTokenHash,
    expiresAt: authUtil.getRefreshTokenExpiry(),
  });

  const accessToken = jwtUtil.generateAccessToken({
    sub: user._id,
    role: user.role,
    sid: sessionId,
  });

  return {
    accessToken,
    refreshToken,
    user: toSafeUser(user),
  };
}

async function login({ username, password }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, 'Invalid credentials');
  }

  authUtil.checkAccountLock(user);

  const isPasswordValid = await user.isValidPassword(password);

  if (!isPasswordValid) {
    await authUtil.registerFailedLogin(user);
    throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, 'Invalid credentials');
  }

  authUtil.resetLoginAttempts(user);

  user.lastLoginAt = new Date();
  await user.save();

  const sessionId = crypto.randomUUID();

  const refreshToken = cryptoUtil.generateRefreshToken();
  const refreshTokenHash = cryptoUtil.hashToken(refreshToken);

  await Session.create({
    sessionId,
    userId: user._id,
    refreshTokenHash,
    expiresAt: authUtil.getRefreshTokenExpiry(),
  });

  const accessToken = jwtUtil.generateAccessToken({
    sub: user._id,
    role: user.role,
    sid: sessionId,
  });

  return {
    user: toSafeUser(user),
    accessToken,
    refreshToken,
  };
}

const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError(ERROR_CODES.SESSION_REQUIRED, 'Session is required');
  }

  const incomingHash = cryptoUtil.hashToken(refreshToken);
  const now = new Date();

  const newRefreshToken = cryptoUtil.generateRefreshToken();
  const newHash = cryptoUtil.hashToken(newRefreshToken);

  // Atomic refresh token rotation
  const session = await Session.findOneAndUpdate(
    {
      refreshTokenHash: incomingHash,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: newHash,
        previousTokenHash: incomingHash,
        lastUsedAt: now,
      },
    },
    {
      new: true,
    },
  );

  if (!session) {
    // Token expired
    const expiredSession = await Session.findOne({
      refreshTokenHash: incomingHash,
      expiresAt: { $lte: now },
    });

    if (expiredSession) {
      await expiredSession.deleteOne();

      throw new AppError(ERROR_CODES.SESSION_EXPIRED, 'Session expired');
    }

    // Reuse detection
    const reusedSession = await Session.findOne({
      previousTokenHash: incomingHash,
    }).lean();

    if (reusedSession) {
      await Session.deleteMany({ userId: reusedSession.userId });

      throw new AppError(
        ERROR_CODES.SESSION_REUSE,
        'Session reuse detected. All sessions revoked.',
      );
    }

    throw new AppError(
      ERROR_CODES.SESSION_NOT_FOUND,
      'Session not found or invalid',
    );
  }

  const user = await findActiveUserById(session.userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  const accessToken = jwtUtil.generateAccessToken({
    sub: session.userId,
    role: user.role,
    sid: session.sessionId,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

async function logout(refreshToken) {
  const incomingHash = cryptoUtil.hashToken(refreshToken);
  await Session.deleteOne({ refreshTokenHash: incomingHash });

  return { success: true };
}

async function logoutAll(userId) {
  const user = await findActiveUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  await Session.deleteMany({ userId });

  return { success: true };
}

async function changePassword({ userId, currentPassword, newPassword }) {
  const user = await findActiveUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User does not exist');
  }

  const isPasswordValid = await user.isValidPassword(currentPassword);

  if (!isPasswordValid) {
    throw new AppError(
      ERROR_CODES.INVALID_CURRENT_PASSWORD,
      'Current password is invalid',
    );
  }

  const isSamePassword = await user.isValidPassword(newPassword);

  if (isSamePassword) {
    throw new AppError(
      ERROR_CODES.PASSWORD_SAME_AS_CURRENT,
      'New password must be different',
    );
  }

  const newHash = await bcryptUtil.hashData(newPassword, 12);
  user.passwordHash = newHash;
  await user.save();

  await Session.deleteMany({ userId });

  return true;
}

module.exports = {
  register,
  login,
  refreshSession,
  logout,
  logoutAll,
  changePassword,
};
