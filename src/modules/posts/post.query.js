const Post = require('./post.model');

function findPostById(id) {
  return Post.findById(id);
}

function findActivePostById(id) {
  return Post.findOne({
    _id: id,
    status: 'active',
  });
}

module.exports = {
  findPostById,
  findActivePostById,
};
