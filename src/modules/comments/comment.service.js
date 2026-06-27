const Comment = require('./comment.model');
const Post = require('../posts/post.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const { findPost } = require('../posts/post.query');
const { findActiveUserById } = require('../users/user.query');

async function createComment({ authorId, postId, body }) {
  const author = await findActiveUserById(authorId);
  if (!author) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  // Can't comment under inactive posts
  const post = await findPost({ _id: postId, status: 'active' });
  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND, 'Post not found');
  }

  const comment = await Comment.create({
    authorId,
    postId,
    communityId: post.communityId,
    body,
  });

  await Post.findByIdAndUpdate(post._id, {
    $inc: {
      commentCount: 1,
    },
    $set: {
      lastActivityAt: new Date(),
    },
  });

  return {
    id: comment._id.toString(),
    body: comment.body,
    createdAt: comment.createdAt,
    editedAt: comment.editedAt,
    parentId: null,
    postId: comment.postId.toString(),

    author: {
      id: author._id.toString(),
      username: author.username,
      avatarUrl: author.avatarUrl,
    },
  };
}

module.exports = {
  createComment,
};
