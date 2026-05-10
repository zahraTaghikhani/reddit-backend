const crypto = require('crypto');

const User = require('../models/user.model');
const Session = require('../models/session.model');

const AppError = require('../errors/AppError');

const authUtil = require('../utils/auth.util');
const bcryptUtil = require('../utils/bcrypt.util');
const jwtUtil = require('../utils/jwt.util');
const cryptoUtil = require('../utils/crypto.util');

const { toSafeUser } = require('../modules/user/user.mapper');

async function register({ username, password }) {
  const existingUser = await User.findOne({ username }).lean();
  if (existingUser) {
    throw new AppError('USER_ALREADY_EXISTS', 'Username already taken', 409);
  }

  const hashedPassword = await bcryptUtil.hashData(password);

  const user = await User.create({
    username,
    passwordHash: hashedPassword,
    lastLoginAt: new Date(),
  });

  const sessionId = crypto.randomUUID();

  const refreshToken = cryptoUtil.generateRefreshToken();
  const refreshTokenHash = cryptoUtil.hashToken(refreshToken);

  await Session.create({
    sessionId,
    userId: user._id,
    refreshTokenHash,
    expiresAt: tokenUtil.getRefreshTokenExpiry(),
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
  const user = await User.findOne({ username });

  if (!user) {
    throw new AppError('INVALID_CREDENTIALS', 'Invalid credentials', 401);
  }

  authUtil.checkAccountLock(user);

  const isPasswordValid = await user.isValidPassword(password);

  if (!isPasswordValid) {
    await authUtil.registerFailedLogin(user);
    throw new AppError('INVALID_CREDENTIALS', 'Invalid credentials', 401);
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
    expiresAt: tokenUtil.getRefreshTokenExpiry(),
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

module.exports = {
  register,
  login,
};
