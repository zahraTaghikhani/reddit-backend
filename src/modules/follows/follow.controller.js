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

module.exports = {
  followUser: asyncHandler(followUser),
  unfollowUser: asyncHandler(unfollowUser),
};
