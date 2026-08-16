const Follow = require('../modules/follows/follow.model');

const logger = require('../utils/logger');

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedFollowings(users) {
  await Follow.deleteMany();

  const follows = [];

  for (const user of users) {
    // Prevent following yourself.
    const candidates = users.filter(
      (candidate) => !candidate._id.equals(user._id),
    );

    // Each user follows between 2 and 8 users.
    const followCount = randomInt(2, 8);

    const selectedUsers = shuffle(candidates).slice(0, followCount);

    for (const target of selectedUsers) {
      follows.push({
        followerId: user._id,
        followingId: target._id,
      });

      // Keep denormalized counters in sync.
      user.followingCount++;
      target.followerCount++;
    }
  }

  await Follow.insertMany(follows);

  // Persist updated counters.
  await Promise.all(users.map((user) => user.save()));

  logger.info(`Seeded ${follows.length} follows`);

  return follows;
}

module.exports = seedFollowings;
