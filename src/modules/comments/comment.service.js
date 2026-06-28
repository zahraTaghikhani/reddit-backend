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
      topLevelCommentCount: 1,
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

async function createReply({ authorId, parentCommentId, body }) {
  const author = await findActiveUserById(authorId);
  if (!author) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  // Can't reply inactive comments
  const parentComment = await Comment.findOne({
    _id: parentCommentId,
    status: 'active',
  });
  if (!parentComment) {
    throw new AppError(ERROR_CODES.COMMENT_NOT_FOUND, 'Comment not found');
  }

  // Can't reply under inactive posts
  const post = await findPost({ _id: parentComment.postId, status: 'active' });
  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND, 'Post not found');
  }

  const reply = await Comment.create({
    authorId,
    parentId: parentComment._id,
    postId: post._id,
    communityId: parentComment.communityId,
    body,
  });

  // Update post's lastActivityAt and commentCount
  await Post.findByIdAndUpdate(post._id, {
    $inc: {
      commentCount: 1,
    },
    $set: {
      lastActivityAt: new Date(),
    },
  });

  // Update parent comment's astActivityAt and reply
  await Comment.findByIdAndUpdate(parentCommentId, {
    $inc: { replyCount: 1 },
    lastActivityAt: new Date(),
  });

  return {
    id: reply._id.toString(),
    body: reply.body,
    createdAt: reply.createdAt,
    editedAt: reply.editedAt,
    parentId: parentComment._id.toString(),
    postId: post._id.toString(),

    author: {
      id: author._id.toString(),
      username: author.username,
      avatarUrl: author.avatarUrl,
    },
  };
}

module.exports = {
  createComment,
  createReply,
};
