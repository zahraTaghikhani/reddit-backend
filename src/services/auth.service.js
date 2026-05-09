const crypto = require('crypto');

const User = require('../models/user.schema');

const AppError = require('../errors/AppError');

const bcryptUtil = require('../utils/bcrypt.util');
const jwtUtil = require('../utils/jwt.util');
const cryptoUtil = require('../utils/crypto.util');

const { toSafeUser } = require('../modules/user/user.mapper');

async function register(userData) {
  const existingUser = await User.findOne({ username: userData.username });
  if (existingUser) {
    throw new AppError('USER_ALREADY_EXISTS', 'Username already taken', 409);
  }

  const hashedPassword = await bcryptUtil.hashData(userData.password);

  const sessionId = crypto.randomUUID();

  const refreshToken = cryptoUtil.generateRefreshToken();
  const refreshTokenHash = cryptoUtil.hashToken(refreshToken);

  const user = new User({
    username: userData.username,
    passwordHash: hashedPassword,
    sessions: [
      {
        sessionId,
        refreshTokenHash,
      },
    ],
  });

  await user.save();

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

module.exports = {
  register,
};
