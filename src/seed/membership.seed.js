const CommunityMembership = require('../modules/communities/communityMembership.model');

const logger = require('../utils/logger');

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedMemberships(users, communities) {
  await CommunityMembership.deleteMany();

  const memberships = [];

  for (const user of users) {
    // Each user joins between 3 and 8 communities.
    const joinedCommunities = shuffle(communities).slice(0, randomInt(3, 8));

    for (const community of joinedCommunities) {
      memberships.push({
        userId: user._id,
        communityId: community._id,
      });

      // Keep denormalized counters in sync.
      user.joinedCommunityCount++;
      community.memberCount++;
    }
  }

  await CommunityMembership.insertMany(memberships);

  // Persist updated users.
  await Promise.all(users.map((user) => user.save()));

  // Persist updated communities.
  await Promise.all(communities.map((community) => community.save()));

  logger.info(`Seeded ${memberships.length} community memberships`);

  return memberships;
}

module.exports = seedMemberships;
