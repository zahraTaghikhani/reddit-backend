const Community = require('../modules/communities/community.model');

const logger = require('../utils/logger');

const communities = require('./data/communities');

async function seedCommunities(users) {
  await Community.deleteMany();

  const communitiesToInsert = communities.map((community, index) => {
    const nameKey = community.name.toLowerCase();

    return {
      ...community,

      nameKey,

      banner: `https://picsum.photos/seed/${nameKey}/1200/300`,

      createdBy: users[index % users.length]._id,
    };
  });

  const createdCommunities = await Community.create(communitiesToInsert);

  logger.info(`Seeded ${createdCommunities.length} communities`);

  return createdCommunities;
}

module.exports = seedCommunities;
