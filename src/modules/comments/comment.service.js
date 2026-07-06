const Comment = require('./comment.model');
const Post = require('../posts/post.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const toCommentResponse = require('./comment.mapper');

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
  }).lean();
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

async function getPostComments({ postId, page = 1, limit = 10 }) {
  // Find any post
  const post = await findPost({ _id: postId });
  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND, 'Post not found');
  }

  const skip = (page - 1) * limit;

  const comments = await Comment.find({ postId, parentId: null })
    .populate('authorId', '_id username avatarUrl status')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return comments.map(toCommentResponse);
}

async function getCommentReplies({ parentCommentId, page = 1, limit = 10 }) {
  // Find the comment (active/inactive)
  const parentComment = await Comment.findById(parentCommentId);
  if (!parentComment) {
    throw new AppError(ERROR_CODES.COMMENT_NOT_FOUND, 'Comment not found');
  }

  const skip = (page - 1) * limit;

  const replies = await Comment.find({ parentId: parentComment._id })
    .populate('authorId', '_id username avatarUrl status')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return replies.map(toCommentResponse);
}

async function updateComment({ comment, authorId }, { body }) {
  const author = await findActiveUserById(authorId);
  if (!author) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  if (comment.status !== 'active') {
    throw new AppError(
      ERROR_CODES.COMMENT_NOT_MODIFIABLE,
      'Comment cannot be modified',
    );
  }

  const post = await findPost({
    _id: comment.postId,
    status: 'active',
  });
  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND, 'Post not found');
  }

  // If there has been actually a change, update post's and comment's lastActivityAt and comment's edited at
  if (body !== comment.body) {
    comment.body = body;

    const now = new Date();

    comment.editedAt = now;
    comment.lastActivityAt = now;
    post.lastActivityAt = now;

    await comment.save();
    await post.save();

    // If the comment is a reply, update its parent lastActivityAt
    if (comment.parentId) {
      await Comment.findByIdAndUpdate(comment.parentId, {
        $set: { lastActivityAt: now },
      });
    }
  }

  await comment.populate('authorId', '_id username avatarUrl status');
  return toCommentResponse(comment);
}

async function deleteComment({ comment, authorId }) {
  const author = await findActiveUserById(authorId);
  if (!author) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND, 'User not found');
  }

  if (comment.status !== 'active') {
    throw new AppError(
      ERROR_CODES.COMMENT_NOT_MODIFIABLE,
      'Comment cannot be modified',
    );
  }

  const post = await findPost({
    _id: comment.postId,
    status: 'active',
  });

  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND, 'Post not found');
  }

  comment.status = 'deleted';
  comment.deletedAt = new Date();

  post.commentCount = Math.max(0, post.commentCount - 1);

  if (comment.parentId === null) {
    post.topLevelCommentCount = Math.max(0, post.topLevelCommentCount - 1);
  }

  await comment.save();
  await post.save();

  if (comment.parentId) {
    await Comment.findByIdAndUpdate(comment.parentId, {
      $inc: { replyCount: -1 },
    });
  }
}

async function getCommentsFeed({ feedType, page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;

  let sortQuery;

  switch (feedType) {
    case 'new':
      sortQuery = { createdAt: -1 };
      break;

    case 'old':
      sortQuery = { createdAt: 1 };
      break;

    case 'active':
      sortQuery = { lastActivityAt: -1 };
      break;

    default:
      throw new AppError(ERROR_CODES.INVALID_FEED_TYPE, 'Invalid feed type');
  }

  const comments = await Comment.find({
    status: 'active',
  })
    .populate('authorId', '_id username avatarUrl status')
    .sort(sortQuery)
    .skip(skip)
    .limit(limit)
    .lean();

  return comments.map(toCommentResponse);
}

module.exports = {
  createComment,
  createReply,
  getPostComments,
  getCommentReplies,
  updateComment,
  deleteComment,
  getCommentsFeed,
};
