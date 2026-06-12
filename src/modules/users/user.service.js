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

async function getUserByUsername(username) {
  const user = await User.findOne({ username });

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  return toSafeUser(user);
}

async function updateUser({ username, updates = {} }) {
  const user = await User.findOne({ username });

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  let hasChanges = false;

  const allowedFields = ['displayName', 'bio', 'avatarUrl'];

  for (const field of allowedFields) {
    if (field in updates && updates[field] !== user[field]) {
      user[field] = updates[field];
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    throw new AppError(ERROR_CODES.NO_CHANGES_DETECTED, 'No changes detected');
  }

  await user.save();

  return toSafeUser(user);
}

async function updateProfile(userId, updates = {}) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  let hasChanges = false;
  const allowedFields = ['displayName', 'bio', 'avatarUrl'];

  for (const field of allowedFields) {
    if (field in updates && updates[field] !== user[field]) {
      user[field] = updates[field];
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    throw new AppError(ERROR_CODES.NO_CHANGES_DETECTED, 'No changes detected');
  }

  await user.save();

  return toSafeUser(user);
}

async function getUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  return toSafeUser(user);
}

async function deleteUser(username) {
  const user = await User.findOne({
    username,
    deletedAt: null,
  });

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found or deleted');
  }

  user.deletedAt = new Date();

  await user.save();

  return toSafeUser(user);
}

module.exports = {
  createUser,
  getUserByUsername,
  getUserById,
  updateUser,
  updateProfile,
  deleteUser,
};
