const Vote = require('../modules/votes/vote.model');

/**
 * Calculates vote counters for a post from the Vote collection.
 *
 * Source of truth:
 * Vote documents
 *
 * Cached values:
 * score
 * upvoteCount
 * downvoteCount
 */
async function calculatePostVoteStats(post) {
  // Load every vote belonging to this post.
  const votes = await Vote.find({
    targetType: 'post',
    targetId: post._id,
  }).lean();

  let upvoteCount = 0;
  let downvoteCount = 0;

  // Count upvotes and downvotes.
  for (const vote of votes) {
    if (vote.value === 1) {
      upvoteCount++;
    } else {
      downvoteCount++;
    }
  }

  // Update cached counters.
  post.upvoteCount = upvoteCount;
  post.downvoteCount = downvoteCount;
  post.score = upvoteCount - downvoteCount;
}

/**
 * Calculates vote counters for a comment from the Vote collection.
 *
 * Source of truth:
 * Vote documents
 *
 * Cached values:
 * score
 * upvoteCount
 * downvoteCount
 */
async function calculateCommentVoteStats(comment) {
  // Load every vote belonging to this comment.
  const votes = await Vote.find({
    targetType: 'comment',
    targetId: comment._id,
  }).lean();

  let upvoteCount = 0;
  let downvoteCount = 0;

  // Count upvotes and downvotes.
  for (const vote of votes) {
    if (vote.value === 1) {
      upvoteCount++;
    } else {
      downvoteCount++;
    }
  }

  // Update cached counters.
  comment.upvoteCount = upvoteCount;
  comment.downvoteCount = downvoteCount;
  comment.score = upvoteCount - downvoteCount;
}

module.exports = {
  calculatePostVoteStats,
  calculateCommentVoteStats,
};
