const { hashData } = require('../../shared/security/bcrypt.util');

const User = require('./user.model');
const { toSafeUser } = require('./user.mapper');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

async function createUser({
  username,
  password,
  role,
  displayName,
  bio,
  avatarUrl,
}) {
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    throw new AppError(
      ERROR_CODES.USER_ALREADY_EXISTS,
      'Username already taken',
    );
  }

  const passwordHash = await hashData(password);

  const user = await User.create({
    username,
    passwordHash,
    role,
    displayName,
    bio,
    avatarUrl,
  });

  return toSafeUser(user);
}

async function getUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  return toSafeUser(user);
}

module.exports = {
  createUser,
  getUserById,
};
