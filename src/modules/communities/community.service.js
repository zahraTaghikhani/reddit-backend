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

module.exports = { createCommunity };
