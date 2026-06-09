const asyncHandler = require('express-async-handler');

const authService = require('./auth.service');

const authConfig = require('../../config/auth.config');

const HTTP_STATUS = require('../../constants/statusCodes');
const sendSuccess = require('../../utils/sendSuccess');

async function register(req, res) {
  const { accessToken, refreshToken, user } = await authService.register(
    req.body,
  );

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.CREATED, { user, accessToken });
}

async function login(req, res) {
  const { user, refreshToken, accessToken } = await authService.login(req.body);

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, { user, accessToken });
}

async function refreshSession(req, res) {
  const { accessToken, refreshToken } = await authService.refreshSession(
    req.cookies?.refreshToken,
  );

  res.cookie('refreshToken', refreshToken, authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, { accessToken });
}

async function logout(req, res) {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return sendSuccess(res, HTTP_STATUS.OK, { message: 'Already logged out' });
  }

  await authService.logout(refreshToken);

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Logged out successfully',
  });
}

async function logoutAll(req, res) {
  const userId = req.user.sub;

  await authService.logoutAll(userId);

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Logged out from all devices',
  });
}

async function changePassword(req, res) {
  const userId = req.user.sub;

  const { currentPassword, newPassword } = req.body;

  await authService.changePassword({ userId, currentPassword, newPassword });

  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Password changed successfully',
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
