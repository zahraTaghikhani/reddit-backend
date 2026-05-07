const asyncHandler = require('express-async-handler');

const User = require('../models/user.schema');
const userService = require('../services/user.service');

const AppError = require('../errors/AppError');

async function createUser(req, res) {
  const safeUser = await userService.createUser(req.body);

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
