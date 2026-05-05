const asyncHandler = require('express-async-handler');
const User = require('../models/user.schema');
const AppError = require('../errors/AppError');

async function createUser(req, res) {
  const { name, email } = req.body;

  const user = new User({
    name,
    email,
  });

  await user.save();

  return res.status(201).json({ success: true, data: { user }, error: null });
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
