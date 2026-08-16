const Comment = require('../modules/comments/comment.model');

const logger = require('../utils/logger');

const commentBodies = require('./data/comments');

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

async function seedComments(users, posts) {
  await Comment.deleteMany();

  const commentsToInsert = [];

  for (const post of posts) {
    // Each post receives between 0 and 8 top-level comments.
    const commentCount = randomInt(0, 8);

    // Prevent duplicate bodies on the same post.
    const bodies = shuffle(commentBodies).slice(0, commentCount);

    for (const body of bodies) {
      const author = randomItem(users);

      // Shared timestamp for this comment.
      const activityTime = new Date();

      commentsToInsert.push({
        authorId: author._id,

        postId: post._id,

        communityId: post.communityId,

        parentId: null,

        body,

        lastActivityAt: activityTime,
      });

      // Keep post counters in sync.
      post.commentCount++;
      post.topLevelCommentCount++;
      post.lastActivityAt = activityTime;
    }
  }

  const createdComments = await Comment.create(commentsToInsert);

  // Persist updated post counters.
  await Promise.all(posts.map((post) => post.save()));

  logger.info(`Seeded ${createdComments.length} comments`);

  return createdComments;
}

module.exports = seedComments;
