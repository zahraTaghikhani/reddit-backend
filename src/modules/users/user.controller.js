const asyncHandler = require('express-async-handler');

const userService = require('./user.service');
const postService = require('../posts/post.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

const authConfig = require('../../config/auth.config');

async function createUser(req, res) {
  const user = await userService.createUser(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, { user });
}

async function updateUser(req, res) {
  const user = await userService.updateUser({
    username: req.params.username,
    updates: req.body,
  });
  return sendSuccess(res, HTTP_STATUS.OK, { user });
}

async function updateProfile(req, res) {
  const user = await userService.updateProfile(req.user.sub, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, { user });
}

async function getUserPage(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const { user, posts } = await userService.getUserPage({
    username: req.params.username,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { user, posts });
}

async function getUserPosts(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await userService.getUserPosts({
    username: req.params.username,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { posts });
}

async function getUserByUsername(req, res) {
  const user = await userService.getUserByUsername(req.params.username);

  return sendSuccess(res, HTTP_STATUS.OK, { user });
}

async function getMe(req, res) {
  const user = await userService.getUserById(req.user.sub);
  return sendSuccess(res, HTTP_STATUS.OK, { user });
}

async function deleteUser(req, res) {
  await userService.deleteUser(req.params.username);
  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'User deleted successfully',
  });
}

async function changeUserPassword(req, res) {
  const { username } = req.params;
  const { newPassword } = req.body;

  await userService.changeUserPassword({
    username,
    newPassword,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Password changed successfully',
  });
}

async function deleteAccount(req, res) {
  const userId = req.user.sub;

  await userService.deleteAccount(userId);
  res.clearCookie('refreshToken', authConfig.refreshCookie);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Account deleted successfully',
  });
}

async function getMyJoinedCommunities(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const userId = req.user.sub;

  const communities = await userService.getMyJoinedCommunities({
    userId,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { communities });
}

async function getUserJoinedCommunities(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const user = await userService.getUserByUsername(req.params.username);
  const userId = user.id;

  const communities = await userService.getUserJoinedCommunities({
    userId,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { communities });
}

module.exports = {
  createUser: asyncHandler(createUser),
  getUserPosts: asyncHandler(getUserPosts),
  getUserByUsername: asyncHandler(getUserByUsername),
  getMe: asyncHandler(getMe),
  updateUser: asyncHandler(updateUser),
  updateProfile: asyncHandler(updateProfile),
  deleteUser: asyncHandler(deleteUser),
  changeUserPassword: asyncHandler(changeUserPassword),
  deleteAccount: asyncHandler(deleteAccount),
  getMyJoinedCommunities: asyncHandler(getMyJoinedCommunities),
  getUserJoinedCommunities: asyncHandler(getUserJoinedCommunities),
};
