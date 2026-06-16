const Follow = require('./follow.model');
const User = require('../users/user.model');

const { toSafeUser } = require('../users/user.mapper');
const {
  findActiveUserBy,
  findAnyUserBy,
} = require('../../shared/queries/user.query');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

async function followUser({ followerId, followingUsername }) {
  const followingUser = await findActiveUserBy('username', followingUsername);

  // Can't follow yourself
  if (!followingUser) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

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
  });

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

module.exports = {
  followUser,
};
