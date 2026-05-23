const Post = require('./post.model');
const AppError = require('../../errors/AppError');

const { generateSlug } = require('../../utils/slug.util');
const toPostResponse = require('./post.mapper');

async function createPost({ authorId, title, body, communityId }) {
  const slug = generateSlug(title);

  const post = await Post.create({
    authorId,
    communityId,
    title,
    body,
    slug,
  });

  return toPostResponse(post);
}

module.exports = {
  createPost,
};
