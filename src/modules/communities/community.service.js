const Community = require('./community.model');
const CommunityMembership = require('./communityMembership.model');
const User = require('../users/user.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const toCommunityResponse = require('./community.mapper');
const { toSafeUser } = require('../users/user.mapper');

async function createCommunity({ createdBy, name, description, banner }) {
  const nameKey = name.trim().toLowerCase();

  const existingCommunity = await Community.findOne({
    nameKey,
  });

  if (existingCommunity) {
    throw new AppError(
      ERROR_CODES.COMMUNITY_ALREADY_EXISTS,
      'Community already exists',
    );
  }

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
  const nameKey = name.trim().toLowerCase();

  const community = await Community.findOne({ nameKey, visibility: 'public' });

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND, 'Community not found');
  }

  return toCommunityResponse(community);
}

async function getCommunitiesFeed({ feedType }) {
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
      throw new AppError(ERROR_CODES.INVALID_FEED_TYPE, 'Invalid feed type');
  }

  const communities = await Community.find({ visibility: 'public' }).sort(
    sortQuery,
  );

  return communities.map(toCommunityResponse);
}

async function updateCommunity(community, { description, banner }) {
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

async function deleteCommunity(community) {
  if (community.deletedAt) {
    throw new AppError(
      ERROR_CODES.COMMUNITY_ALREADY_DELETED,
      'Community is already deleted',
    );
  }

  community.visibility = 'deleted';
  community.deletedAt = new Date();

  await community.save();
}

async function joinCommunity({ userId, communityName }) {
  const nameKey = communityName.trim().toLowerCase();
  const community = await Community.findOne({ nameKey, visibility: 'public' });
  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND, 'Community not found');
  }

  // Prevent duplicate membership
  const existingMembership = await CommunityMembership.findOne({
    userId,
    communityId: community._id,
  });

  if (existingMembership) {
    throw new AppError(
      ERROR_CODES.COMMUNITY_ALREADY_JOINED,
      'Already joined community',
    );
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
  const nameKey = communityName.trim().toLowerCase();

  const community = await Community.findOne({
    nameKey,
    visibility: 'public',
  });

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND, 'Community not found');
  }

  const existingMembership = await CommunityMembership.findOne({
    userId,
    communityId: community._id,
  });

  // Can't leave if not a member
  if (!existingMembership) {
    throw new AppError(
      ERROR_CODES.COMMUNITY_NOT_JOINED,
      'You are not a member',
    );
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
  const nameKey = communityName.trim().toLowerCase();

  const community = await Community.findOne({
    nameKey,
    visibility: 'public',
  });

  if (!community) {
    throw new AppError(
      ERROR_CODES.COMMUNITY_NOT_FOUND,

      'Community not found',
    );
  }

  const skip = (page - 1) * limit;

  const members = await CommunityMembership.find({ communityId: community._id })
    .populate('userId')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return members.map((m) => toSafeUser(m.userId));
}

module.exports = {
  createCommunity,
  getCommunityByName,
  getCommunitiesFeed,
  updateCommunity,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
  getCommunityMembers,
};
