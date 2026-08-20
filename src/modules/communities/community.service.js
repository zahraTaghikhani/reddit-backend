const Community = require('./community.model');
const CommunityMembership = require('./communityMembership.model');
const User = require('../users/user.model');
const Post = require('../posts/post.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const {
  findActiveCommunityByName,
  findCommunityByName,
  normalizeName,
} = require('./community.query');

const { findActiveUserById } = require('../users/user.query');

const toCommunityResponse = require('./community.mapper');
const { toSafeUser } = require('../users/user.mapper');
const toPostResponse = require('../posts/post.mapper');

async function createCommunity({ createdBy, name, description, banner }) {
  const user = await findActiveUserById(createdBy);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const existingCommunity = await findCommunityByName(name);
  if (existingCommunity) {
    throw new AppError(ERROR_CODES.COMMUNITY_ALREADY_EXISTS);
  }

  const nameKey = normalizeName(name);

  const community = await Community.create({
    name,
    nameKey,
    description,
    banner,
    createdBy,
  });

  return toCommunityResponse(community);
}

async function getCommunityPage({ communityName, page = 1, limit = 10 }) {
  const community = await findCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const posts = await Post.find({
    communityId: community._id,
    status: 'active',
  })
    .populate('authorId', '_id username avatarUrl status')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return {
    community: toCommunityResponse(community),
    posts: posts.map(toPostResponse),
  };
}

async function getCommunityByName(name) {
  const community = await findCommunityByName(name);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  return toCommunityResponse(community);
}

async function getCommunityPosts({ communityName, page = 1, limit = 10 }) {
  const community = await findCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const skip = (page - 1) * limit;

  const posts = await Post.find({
    communityId: community._id,
    status: 'active',
  })
    .populate('authorId', '_id username avatarUrl status')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return posts.map(toPostResponse);
}

async function getCommunitiesFeed({ feedType, page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;

  let sortQuery;

  switch (feedType) {
    case 'new':
      sortQuery = { createdAt: -1 };
      break;

    case 'old':
      sortQuery = { createdAt: 1 };
      break;

    case 'active':
      sortQuery = { lastActivityAt: -1 };
      break;

    default:
      throw new AppError(ERROR_CODES.INVALID_FEED_TYPE);
  }

  const communities = await Community.find({ status: 'active' })
    .sort(sortQuery)
    .skip(skip)
    .limit(limit)
    .lean();

  return communities.map(toCommunityResponse);
}

async function updateCommunity(community, { description, banner }) {
  if (community.status === 'archived') {
    throw new AppError(ERROR_CODES.COMMUNITY_INACTIVE);
  }

  let hasChanges = false;

  if (description !== undefined && description !== community.description) {
    community.description = description;

    hasChanges = true;
  }

  if (banner !== undefined && banner !== community.banner) {
    community.banner = banner;

    hasChanges = true;
  }

  if (hasChanges) {
    community.editedAt = new Date();
    community.lastActivityAt = new Date();

    await community.save();
  }
}

async function archiveCommunity(community) {
  if (community.status === 'archived') {
    throw new AppError(ERROR_CODES.COMMUNITY_INACTIVE);
  }

  community.status = 'archived';
  community.archivedAt = new Date();

  await community.save();
}

async function joinCommunity({ userId, communityName }) {
  const user = await findActiveUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const community = await findActiveCommunityByName(communityName);
  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  // Prevent duplicate membership
  const existingMembership = await CommunityMembership.findOne({
    userId,
    communityId: community._id,
  }).lean();

  if (existingMembership) {
    throw new AppError(ERROR_CODES.COMMUNITY_ALREADY_JOINED);
  }

  await CommunityMembership.create({
    userId,
    communityId: community._id,
    joinedAt: new Date(),
  });

  // increase memberCount and joinedCommunityCount by 1
  const updatedCommunity = await Community.findByIdAndUpdate(
    community._id,
    {
      $inc: { memberCount: 1 },
      $set: { lastActivityAt: new Date() },
    },
    { new: true },
  );

  await User.updateOne({ _id: userId }, { $inc: { joinedCommunityCount: 1 } });

  return toCommunityResponse(updatedCommunity);
}

async function leaveCommunity({ userId, communityName }) {
  const user = await findActiveUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const community = await findCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const existingMembership = await CommunityMembership.findOne({
    userId,
    communityId: community._id,
  }).lean();

  // Can't leave if not a member
  if (!existingMembership) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_JOINED);
  }

  await CommunityMembership.deleteOne({
    userId,
    communityId: community._id,
  });

  // Decrease memberCount and joinedCommunityCount by 1
  const updatedCommunity = await Community.findByIdAndUpdate(
    community._id,
    {
      $inc: { memberCount: -1 },
      $set: { lastActivityAt: new Date() },
    },
    { new: true },
  );

  await User.updateOne({ _id: userId }, { $inc: { joinedCommunityCount: -1 } });

  return toCommunityResponse(updatedCommunity);
}

async function getCommunityMembers({ communityName, page = 1, limit = 10 }) {
  const community = await findCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const skip = (page - 1) * limit;

  const members = await CommunityMembership.find({ communityId: community._id })
    .populate('userId', '_id username avatarUrl status')
    .sort({ joinedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return members.map((m) => toSafeUser(m.userId));
}

module.exports = {
  createCommunity,
  getCommunityByName,
  getCommunityPosts,
  getCommunityPage,
  getCommunitiesFeed,
  updateCommunity,
  archiveCommunity,
  joinCommunity,
  leaveCommunity,
  getCommunityMembers,
};
