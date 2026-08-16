const Post = require('../modules/posts/post.model');

const logger = require('../utils/logger');

const { generatePostSlug } = require('../utils/slug.util');

const communityPosts = {
  Programming: require('./data/posts/programming'),
  Movies: require('./data/posts/movies'),
  Books: require('./data/posts/books'),
  Gaming: require('./data/posts/gaming'),
  Anime: require('./data/posts/anime'),
};

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

async function seedPosts(users, communities) {
  await Post.deleteMany();

  const postsToInsert = [];

  for (const community of communities) {
    const posts = communityPosts[community.name];

    if (!posts) continue;

    for (const post of posts) {
      const author = randomItem(users);

      // Shared timestamp for all related updates.
      const activityTime = new Date();

      postsToInsert.push({
        authorId: author._id,

        communityId: community._id,

        title: post.title,

        body: post.body,

        slug: generatePostSlug(post.title),

        lastActivityAt: activityTime,
      });

      // Keep user counters in sync.
      author.postCount++;

      // Keep community counters in sync.
      community.postCount++;
      community.lastActivityAt = activityTime;
    }
  }

  const createdPosts = await Post.create(postsToInsert);

  // Persist updated users.
  await Promise.all(users.map((user) => user.save()));

  // Persist updated communities.
  await Promise.all(communities.map((community) => community.save()));

  logger.info(`Seeded ${createdPosts.length} posts`);

  return createdPosts;
}

module.exports = seedPosts;
