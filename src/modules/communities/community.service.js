const Community = require('./community.model');
const AppError = require('../../errors/AppError');

const toCommunityResponse = require('./community.mapper');

async function createCommunity({ createdBy, name, description, banner }) {
  const nameKey = name.trim().toLowerCase();

  const existingCommunity = await Community.findOne({
    nameKey,
  });

  if (existingCommunity) {
    throw new AppError(
      'COMMUNITY_ALREADY_EXISTS',
      'Community already exists',
      409,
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

async function getCommunityByHandle(handle) {
  const nameKey = handle.trim().toLowerCase();

  const community = await Community.findOne({ nameKey, visibility: 'public' });

  if (!community) {
    throw new AppError('COMMUNITY_NOT_FOUND', 'Community not found', 404);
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
      throw new AppError('INVALID_FEED_TYPE', 'Invalid feed type', 400);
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
    throw new AppError('CONFLICT', 'Community is already deleted', 409);
  }

  community.visibility = 'deleted';
  community.deletedAt = new Date();

  await community.save();
}

module.exports = {
  createCommunity,
  getCommunityByHandle,
  getCommunitiesFeed,
  updateCommunity,
  deleteCommunity,
};
