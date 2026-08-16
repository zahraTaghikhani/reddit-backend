const Vote = require('../modules/votes/vote.model');

const logger = require('../utils/logger');

const { calculateCommentVoteStats } = require('../utils/voteStats.util');

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function getVoteCount() {
  const chance = Math.random();

  // Most comments receive no votes.
  if (chance < 0.55) {
    return 0;
  }

  // Some receive one or two.
  if (chance < 0.75) {
    return randomInt(1, 2);
  }

  // Fewer receive a handful.
  if (chance < 0.9) {
    return randomInt(3, 5);
  }

  // Rarely a comment becomes popular.
  if (chance < 0.98) {
    return randomInt(6, 10);
  }

  // Extremely rare.
  return randomInt(11, 20);
}

async function seedCommentVotes(users, comments) {
  await Vote.deleteMany({ targetType: 'comment' });

  const votesToInsert = [];

  for (const comment of comments) {
    const voteCount = Math.min(getVoteCount(), users.length);

    if (voteCount === 0) {
      continue;
    }

    // Prevent duplicate voters.
    const voters = shuffle(users).slice(0, voteCount);

    for (const voter of voters) {
      votesToInsert.push({
        voterId: voter._id,

        targetType: 'comment',

        targetId: comment._id,

        // Comments are even more upvote-biased.
        value: Math.random() < 0.9 ? 1 : -1,
      });
    }
  }

  await Vote.insertMany(votesToInsert);

  // Refresh cached counters.
  for (const comment of comments) {
    await calculateCommentVoteStats(comment);
  }

  await Promise.all(comments.map((comment) => comment.save()));

  logger.info(`Seeded ${votesToInsert.length} comment votes`);

  return votesToInsert;
}

module.exports = seedCommentVotes;
