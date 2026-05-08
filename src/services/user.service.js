const bcrypt = require('bcryptjs');

const User = require('../models/user.schema');
const { toSafeUser } = require('../modules/user/user.mapper');

const AppError = require('../errors/AppError');

async function createUser(userData) {
  const { username, password, role } = userData;

  const existingUser = await User.findOne({ username });
  if (existingUser) {
    throw new AppError('USER_ALREADY_EXISTS', 'Username already taken', 409);
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = new User({
    username,
    passwordHash,
    role,
  });

  await user.save();

  return toSafeUser(user);
}

async function getUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found', 404);
  }

  return toSafeUser(user);
}

module.exports = {
  createUser,
  getUserById,
};
