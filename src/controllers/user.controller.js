const asyncHandler = require('express-async-handler');
const User = require('../models/user.schema');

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
    return res.status(404).json({
      success: false,
      data: null,
      error: {
        message: 'User not found',
      },
    });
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
