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
  const { followers, pagination } = await followService.getUserFollowers({
    username: req.params.username,
    cursor: req.query.cursor,
    limit: req.query.limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    followers,
    pagination,
  });
}

async function getUserFollowings(req, res) {
  const { followings, pagination } = await followService.getUserFollowings({
    username: req.params.username,
    cursor: req.query.cursor,
    limit: req.query.limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    followings,
    pagination,
  });
}

module.exports = {
  followUser: asyncHandler(followUser),
  unfollowUser: asyncHandler(unfollowUser),
  getUserFollowers: asyncHandler(getUserFollowers),
  getUserFollowings: asyncHandler(getUserFollowings),
};
