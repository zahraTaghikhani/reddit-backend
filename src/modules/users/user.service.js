const { hashData } = require('../../shared/security/bcrypt.util');

const User = require('./user.model');
const Session = require('../auth/session.model');
const Post = require('../posts/post.model');
const CommunityMembership = require('../communities/communityMembership.model');

const bcryptUtil = require('../../shared/security/bcrypt.util');

const { toSafeUser } = require('./user.mapper');
const toCommunityResponse = require('../communities/community.mapper');
const toPostResponse = require('../posts/post.mapper');

const {
  findActiveUserById,
  findUserByUsername,
  findUserById,
  findActiveUserByUsername,
} = require('./user.query');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

// Helpers
async function fetchJoinedCommunities(userId, page, limit) {
  const skip = (page - 1) * limit;

  const communities = await CommunityMembership.find({ userId })
    .populate('communityId', '_id name banner')
    .sort({ joinedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return communities.map((c) => toCommunityResponse(c.communityId));
}

// Services
async function createUser({
  username,
  password,
  role,
  displayName,
  bio,
  avatarUrl,
}) {
  const existingUser = await findUserByUsername(username);
  if (existingUser) {
    throw new AppError(
      ERROR_CODES.USER_ALREADY_EXISTS,
      'A user with this username already exists.',
    );
  }

  const passwordHash = await hashData(password);

  const user = await User.create({
    username,
    passwordHash,
    role,
    displayName,
    bio,
    avatarUrl,
  });

  return toSafeUser(user);
}

async function getUserByUsername(username) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  return toSafeUser(user);
}

async function getUserPosts({ username, page = 1, limit = 10 }) {
  const user = await findActiveUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }
  const authorId = user._id;

  const skip = (page - 1) * limit;

  const posts = await Post.find({ authorId, status: 'active' })
    .populate('communityId', '_id name banner')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return posts.map(toPostResponse);
}

async function getUserPage({ username, page = 1, limit = 10 }) {
  const user = await findUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const skip = (page - 1) * limit;

  const posts = await Post.find({
    authorId: user._id,
    status: 'active',
  })
    .populate('communityId', '_id name banner')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    user: toSafeUser(user),
    posts: posts.map(toPostResponse),
  };
}

async function updateUser({ username, updates = {} }) {
  const user = await findUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  if (user.status === 'inactive') {
    throw new AppError(ERROR_CODES.USER_INACTIVE);
  }

  let hasChanges = false;

  const allowedFields = ['displayName', 'bio', 'avatarUrl'];

  for (const field of allowedFields) {
    if (field in updates && updates[field] !== user[field]) {
      user[field] = updates[field];
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    throw new AppError(ERROR_CODES.NO_CHANGES_DETECTED);
  }

  await user.save();

  return toSafeUser(user);
}

async function updateProfile(userId, updates = {}) {
  const user = await findActiveUserById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }
  let hasChanges = false;
  const allowedFields = ['displayName', 'bio', 'avatarUrl'];

  for (const field of allowedFields) {
    if (field in updates && updates[field] !== user[field]) {
      user[field] = updates[field];
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    throw new AppError(ERROR_CODES.NO_CHANGES_DETECTED);
  }

  await user.save();

  return toSafeUser(user);
}

async function getUserById(userId) {
  const user = await findActiveUserById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  return toSafeUser(user);
}

async function deleteUser(username) {
  const user = await findUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  if (user.status === 'inactive') {
    throw new AppError(ERROR_CODES.USER_INACTIVE);
  }

  user.deactivatedAt = new Date();
  user.status = 'inactive';

  await user.save();

  return toSafeUser(user);
}

async function changeUserPassword({ username, newPassword }) {
  const user = await findUserByUsername(username);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  if (user.status === 'inactive') {
    throw new AppError(ERROR_CODES.USER_INACTIVE);
  }

  user.passwordHash = await bcryptUtil.hashData(newPassword);
  await user.save();

  await Session.deleteMany({ userId: user._id });

  return true;
}

async function deleteAccount(userId) {
  const user = await findActiveUserById(userId);

  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  await Session.deleteMany({ userId });

  user.deactivatedAt = new Date();
  user.status = 'inactive';

  await user.save();

  return true;
}

async function getUserJoinedCommunities({ userId, page = 1, limit = 10 }) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  return fetchJoinedCommunities(userId, page, limit);
}

async function getMyJoinedCommunities({ userId, page = 1, limit = 10 }) {
  const user = await findActiveUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  return fetchJoinedCommunities(userId, page, limit);
}

module.exports = {
  createUser,
  getUserByUsername,
  getUserPage,
  getUserPosts,
  getUserById,
  updateUser,
  updateProfile,
  deleteUser,
  changeUserPassword,
  deleteAccount,
  getUserJoinedCommunities,
  getMyJoinedCommunities,
};
