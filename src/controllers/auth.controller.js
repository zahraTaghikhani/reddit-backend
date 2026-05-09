const asyncHandler = require('express-async-handler');

const authService = require('../services/auth.service');

const authConfig = require('../config/auth.config');

async function register(req, res) {
  const { accessToken, refreshToken, user } = await authService.register(
    req.body,
  );

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return res.status(201).json({
    success: true,
    data: {
      accessToken,
      user,
    },
    error: null,
  });
}

module.exports = {
  register: asyncHandler(register),
};
