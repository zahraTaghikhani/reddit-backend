const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');

const User = require('../models/user.schema');
const AppError = require('../errors/AppError');

async function createUser(req, res) {
  const { username, password, role } = req.body;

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

  return res.status(201).json({
    success: true,
    data: { user: safeUser },
    error: null,
  });
}

async function getUserById(req, res) {
  const id = req.params.id;
  const user = await User.findById(id);

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found', 404);
  }

  return res.json({
    success: true,
    data: {
      user,
    },
    error: null,
  });
}

module.exports = {
  createUser: asyncHandler(createUser),
  getUserById: asyncHandler(getUserById),
};
