const Comment = require('../modules/comments/comment.model');

const logger = require('../utils/logger');

const replyBodies = require('./data/replies');

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

async function seedReplies(users, posts, comments) {
  const repliesToInsert = [];

  for (const comment of comments) {
    // Around 40% of comments receive replies.
    if (Math.random() > 0.4) continue;

    // Each replied comment gets between 1 and 4 replies.
    const replyCount = randomInt(1, 4);

    // Avoid duplicate reply bodies on the same thread.
    const bodies = shuffle(replyBodies).slice(0, replyCount);

    for (const body of bodies) {
      const author = randomItem(users);

      repliesToInsert.push({
        authorId: author._id,

        postId: comment.postId,

        communityId: comment.communityId,

        parentId: comment._id,

        body,
      });

      // Keep parent comment counters in sync.
      comment.replyCount++;

      // Keep post counters in sync.
      const post = posts.find((p) => p._id.equals(comment.postId));

      if (post) {
        post.commentCount++;
        post.lastActivityAt = new Date();
      }

      comment.lastActivityAt = new Date();
    }
  }

  const createdReplies = await Comment.create(repliesToInsert);

  await Promise.all(comments.map((comment) => comment.save()));
  await Promise.all(posts.map((post) => post.save()));

  logger.info(`Seeded ${createdReplies.length} replies`);

  return createdReplies;
}

module.exports = seedReplies;
