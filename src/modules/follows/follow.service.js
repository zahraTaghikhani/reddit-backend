const Follow = require('./follow.model');
const User = require('../users/user.model');

const { toSafeUser } = require('../users/user.mapper');
const {
  findActiveUserByUsername,
  findActiveUserById,
} = require('../users/user.query');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const cursorPaginate = require('../../utils/pagination/cursorPagination.util');
const cursorOrderings = require('../../constants/cursorOrderings');

async function followUser({ followerId, followingUsername }) {
  const follower = await findActiveUserById(followerId);
  if (!follower) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const followingUser = await findActiveUserByUsername(followingUsername);
  if (!followingUser) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  // Can't follow yourself
  if (followerId.toString() === followingUser._id.toString()) {
    throw new AppError(ERROR_CODES.CANNOT_FOLLOW_YOURSELF);
  }

  // Already following the user
  const alreadyFollowing = await Follow.findOne({
    followerId,
    followingId: followingUser._id,
  }).lean();

  if (alreadyFollowing) {
    throw new AppError(ERROR_CODES.USER_ALREADY_FOLLOWED);
  }

  await Follow.create({
    followerId,
    followingId: followingUser._id,
  });

  await User.updateOne(
    { _id: followingUser._id },
    { $inc: { followerCount: 1 } },
  );

  await User.updateOne({ _id: followerId }, { $inc: { followingCount: 1 } });

  return toSafeUser(followingUser);
}

async function unfollowUser({ followerId, followingUsername }) {
  const follower = await findActiveUserById(followerId);
  if (!follower) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const followingUser = await findActiveUserByUsername(followingUsername);
  if (!followingUser) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  // Not following the user
  const existingFollow = await Follow.findOne({
    followerId,
    followingId: followingUser._id,
  }).lean();

  if (!existingFollow) {
    throw new AppError(ERROR_CODES.USER_NOT_FOLLOWED);
  }

  await Follow.deleteOne({
    followerId,
    followingId: followingUser._id,
  });

  await User.updateOne(
    { _id: followingUser._id },
    { $inc: { followerCount: -1 } },
  );

  await User.updateOne({ _id: followerId }, { $inc: { followingCount: -1 } });

  return toSafeUser(followingUser);
}

async function getUserFollowers({ username, cursor, limit = 10 }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const result = await cursorPaginate({
    model: Follow,

    filter: {
      followingId: user._id,
    },

    cursor,
    limit,

    ordering: cursorOrderings.followedAtDesc,

    populate: {
      path: 'followerId',
      select: '_id username avatarUrl status',
    },
  });

  return {
    followers: result.items.map((follow) => toSafeUser(follow.followerId)),
    pagination: result.pagination,
  };
}

async function getUserFollowings({ username, cursor, limit = 10 }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const result = await cursorPaginate({
    model: Follow,

    filter: {
      followerId: user._id,
    },

    cursor,
    limit,

    ordering: cursorOrderings.followedAtDesc,

    populate: {
      path: 'followingId',
      select: '_id username avatarUrl status',
    },
  });

  return {
    followings: result.items.map((follow) => toSafeUser(follow.followingId)),
    pagination: result.pagination,
  };
}
module.exports = {
  followUser,
  unfollowUser,
  getUserFollowers,
  getUserFollowings,
};
