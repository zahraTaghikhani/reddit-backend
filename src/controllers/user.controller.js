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
  const safeUser = await userService.getUserById(req.params.id);

  return res.json({
    success: true,
    data: {
      user: safeUser,
    },
    error: null,
  });
}

module.exports = {
  createUser: asyncHandler(createUser),
  getUserById: asyncHandler(getUserById),
};
