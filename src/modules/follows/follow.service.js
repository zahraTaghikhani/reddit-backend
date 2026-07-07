const Follow = require('./follow.model');
const User = require('../users/user.model');

const { toSafeUser } = require('../users/user.mapper');
const {
  findActiveUserByUsername,
  findActiveUserById,
} = require('../users/user.query');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

async function followUser({ followerId, followingUsername }) {
  const follower = await findActiveUserById(followerId);
  if (!follower) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  const followingUser = await findActiveUserByUsername(followingUsername);
  if (!followingUser) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  // Can't follow yourself
  if (followerId.toString() === followingUser._id.toString()) {
    throw new AppError(
      ERROR_CODES.CANNOT_FOLLOW_YOURSELF,
      'You cannot follow yourself',
    );
  }

  // Already following the user
  const alreadyFollowing = await Follow.findOne({
    followerId,
    followingId: followingUser._id,
  }).lean();

  if (alreadyFollowing) {
    throw new AppError(
      ERROR_CODES.USER_ALREADY_FOLLOWED,
      'You are already following this user',
    );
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
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  const followingUser = await findActiveUserByUsername(followingUsername);
  if (!followingUser) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  // Not following the user
  const existingFollow = await Follow.findOne({
    followerId,
    followingId: followingUser._id,
  }).lean();

  if (!existingFollow) {
    throw new AppError(
      ERROR_CODES.USER_NOT_FOLLOWED,
      'You are not following this user',
    );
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

async function getUserFollowers({ username, page = 1, limit = 10 }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  const skip = (page - 1) * limit;

  const followers = await Follow.find({
    followingId: user._id,
  })
    .populate('followerId', '_id username avatarUrl status')
    .sort({ followedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return followers.map((f) => toSafeUser(f.followerId));
}

async function getUserFollowings({ username, page = 1, limit = 10 }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  const skip = (page - 1) * limit;

  const followings = await Follow.find({
    followerId: user._id,
  })
    .populate('followingId', '_id username avatarUrl status')
    .sort({ followedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return followings.map((f) => toSafeUser(f.followingId));
}

module.exports = {
  followUser,
  unfollowUser,
  getUserFollowers,
  getUserFollowings,
};
