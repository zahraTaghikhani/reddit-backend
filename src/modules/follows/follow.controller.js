const asyncHandler = require('express-async-handler');

const followService = require('./follow.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

async function followUser(req, res) {
  const followerId = req.user.sub;
  const followingUsername = req.params.username;

  const following = await followService.followUser({
    followerId,
    followingUsername,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    user: following,
  });
}

async function unfollowUser(req, res) {
  const followerId = req.user.sub;
  const followingUsername = req.params.username;

  const following = await followService.unfollowUser({
    followerId,
    followingUsername,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    user: following,
  });
}

async function getUserFollowers(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const username = req.params.username;

  const followers = await followService.getUserFollowers({
    username,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    followers,
  });
}

async function getUserFollowings(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const username = req.params.username;

  const followings = await followService.getUserFollowings({
    username,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    followings,
  });
}

module.exports = {
  followUser: asyncHandler(followUser),
  unfollowUser: asyncHandler(unfollowUser),
  getUserFollowers: asyncHandler(getUserFollowers),
  getUserFollowings: asyncHandler(getUserFollowings),
};
