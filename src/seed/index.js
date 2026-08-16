const logger = require('../utils/logger');
const seedComments = require('./comments.seed');
const seedCommunities = require('./communities.seed');
const seedFollowings = require('./follow.seed');
const seedMemberships = require('./membership.seed');
const seedPosts = require('./posts.seed');
const seedPostVotes = require('./postVotes.seed');
const seedReplies = require('./replies.seed');
const seedUsers = require('./users.seed');
const seedCommentVotes = require('./commentVotes.seed');

async function runSeed() {
  logger.info('Running seed...');

  // Core entities
  const users = await seedUsers();
  const communities = await seedCommunities(users);

  // User relations
  await seedMemberships(users, communities);
  await seedFollowings(users);

  // Content
  const posts = await seedPosts(users, communities);
  const comments = await seedComments(users, posts);
  const replies = await seedReplies(users, posts, comments);
  const allComments = [...comments, ...replies];

  // Engagement
  await seedPostVotes(users, posts);
  await seedCommentVotes(users, allComments);

  return { users, communities, posts, comments, replies };
}

module.exports = runSeed;
