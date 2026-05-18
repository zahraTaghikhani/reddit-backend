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

async function login(req, res) {
  const { user, refreshToken, accessToken } = await authService.login(req.body);

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return res.status(200).json({
    success: true,
    data: {
      accessToken,
      user,
    },
    error: null,
  });
}

async function refreshSession(req, res) {
  const { accessToken, refreshToken } = await authService.refreshSession(
    req.cookies?.refreshToken,
  );

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return res.status(200).json({
    success: true,
    data: {
      accessToken,
    },
    error: null,
  });
}

async function logout(req, res) {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(200).json({
      success: true,
      data: {
        message: 'Already logged out.',
      },
      error: null,
    });
  }

  await authService.logout(refreshToken);

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return res.status(200).json({
    success: true,
    data: {
      message: 'Logged out successfully',
    },
    error: null,
  });
}

async function logoutAll(req, res) {
  const userId = req.user.sub;

  await authService.logoutAll(userId);

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return res.status(200).json({
    success: true,
    data: {
      message: 'Logged out from all devices.',
    },
    error: null,
  });
}

async function changePassword(req, res) {
  const userId = req.user.sub;

  const { currentPassword, newPassword } = req.body;

  await authService.changePassword({ userId, currentPassword, newPassword });

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return res.json({
    success: true,
    data: {
      message: 'Password changed successfully',
    },
    error: null,
  });
}

module.exports = {
  register: asyncHandler(register),
  login: asyncHandler(login),
  refreshSession: asyncHandler(refreshSession),
  logout: asyncHandler(logout),
  logoutAll: asyncHandler(logoutAll),
  changePassword: asyncHandler(changePassword),
};
