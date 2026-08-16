const Vote = require('../modules/votes/vote.model');

const logger = require('../utils/logger');

const { calculatePostVoteStats } = require('../utils/voteStats.util');

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function getVoteCount() {
  const chance = Math.random();

  // Most posts receive a moderate number of votes.
  if (chance < 0.2) {
    return randomInt(0, 5);
  }

  if (chance < 0.6) {
    return randomInt(6, 15);
  }

  if (chance < 0.9) {
    return randomInt(16, 35);
  }

  // A few posts become popular.
  return randomInt(36, 60);
}

async function seedPostVotes(users, posts) {
  await Vote.deleteMany({ targetType: 'post' });

  const votesToInsert = [];

  for (const post of posts) {
    const voteCount = Math.min(getVoteCount(), users.length);

    // Prevent duplicate voters.
    const voters = shuffle(users).slice(0, voteCount);

    for (const voter of voters) {
      votesToInsert.push({
        voterId: voter._id,

        targetType: 'post',

        targetId: post._id,

        // Reddit is heavily upvote-biased.
        value: Math.random() < 0.85 ? 1 : -1,
      });
    }
  }

  await Vote.insertMany(votesToInsert);

  // Refresh cached counters.
  for (const post of posts) {
    await calculatePostVoteStats(post);
  }

  await Promise.all(posts.map((post) => post.save()));

  logger.info(`Seeded ${votesToInsert.length} post votes`);

  return votesToInsert;
}

module.exports = seedPostVotes;
