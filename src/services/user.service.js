const bcrypt = require('bcryptjs');

const User = require('../models/user.schema');
const AppError = require('../errors/AppError');

async function createUser(userData) {
  const { username, password, role } = userData;

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = new User({
    username,
    passwordHash,
    role,
  });

  await user.save();

  const safeUser = {
    id: user._id,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
  };

  return safeUser;
}

async function getUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found', 404);
  }

  const safeUser = {
    id: user._id,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
  };

  return safeUser;
}

module.exports = {
  createUser,
  getUserById,
};
