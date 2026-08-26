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
const toPostResponse = require('../posts/post.mapper');
const { toSafeUser } = require('../users/user.mapper');

const cursorPaginate = require('../../utils/pagination/cursorPagination.util');
const cursorOrderings = require('../../constants/cursorOrderings');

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

async function getCommunityByName(name) {
  const community = await findActiveCommunityByName(name);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  return toCommunityResponse(community);
}

async function getCommunityPosts({ communityName, cursor, limit = 20 }) {
  const community = await findActiveCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const result = await cursorPaginate({
    model: Post,

    filter: {
      communityId: community._id,
      status: 'active',
    },

    cursor,
    limit,

    ordering: cursorOrderings.createdAtDesc,

    populate: {
      path: 'authorId',
      select: '_id username avatarUrl status',
    },
  });

  return {
    posts: result.items.map(toPostResponse),
    pagination: result.pagination,
  };
}

async function getCommunitiesFeed({ feedType, cursor, limit = 10 }) {
  let ordering;

  switch (feedType) {
    case 'new':
      ordering = cursorOrderings.createdAtDesc;
      break;

    case 'old':
      ordering = cursorOrderings.createdAtAsc;
      break;

    case 'active':
      ordering = cursorOrderings.lastActivityAtDesc;
      break;

    default:
      throw new AppError(ERROR_CODES.INVALID_FEED_TYPE);
  }

  const result = await cursorPaginate({
    model: Community,

    filter: {
      status: 'active',
    },

    cursor,
    limit,

    ordering,
  });

  return {
    communities: result.items.map(toCommunityResponse),
    pagination: result.pagination,
  };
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

async function getCommunityMembers({ communityName, cursor, limit = 10 }) {
  const community = await findCommunityByName(communityName);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const result = await cursorPaginate({
    model: CommunityMembership,

    filter: {
      communityId: community._id,
    },

    cursor,
    limit,

    ordering: cursorOrderings.joinedAtDesc,

    populate: {
      path: 'userId',
      select: '_id username avatarUrl status',
    },
  });

  return {
    members: result.items.map((member) => toSafeUser(member.userId)),
    pagination: result.pagination,
  };
}

module.exports = {
  createCommunity,
  getCommunityByName,
  getCommunityPosts,
  getCommunitiesFeed,
  updateCommunity,
  archiveCommunity,
  joinCommunity,
  leaveCommunity,
  getCommunityMembers,
};
