const Post = require('./post.model');

async function findPost(filter = {}) {
  return Post.findOne(filter);
}

async function findPosts(filter = {}, options = {}) {
  const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;

  const skip = (page - 1) * limit;

  return Post.find(filter).sort(sort).skip(skip).limit(limit);
}

module.exports = {
  findPost,
  findPosts,
};
