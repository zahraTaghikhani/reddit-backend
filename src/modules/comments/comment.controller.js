const asyncHandler = require('express-async-handler');

const commentService = require('./comment.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

async function createComment(req, res) {
  const comment = await commentService.createComment({
    authorId: req.user.sub,
    postId: req.params.postId,
    body: req.body.body,
  });

  return sendSuccess(res, HTTP_STATUS.CREATED, { comment });
}

async function createReply(req, res) {
  const reply = await commentService.createReply({
    authorId: req.user.sub,
    parentCommentId: req.params.commentId,
    body: req.body.body,
  });

  return sendSuccess(res, HTTP_STATUS.CREATED, { reply });
}

async function getPostComments(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const comments = await commentService.getPostComments({
    postId: req.params.postId,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { comments });
}

async function getCommentReplies(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const replies = await commentService.getCommentReplies({
    parentCommentId: req.params.commentId,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { replies });
}

async function updateComment(req, res) {
  const comment = await commentService.updateComment(
    {
      comment: req.resource,
      authorId: req.user.sub,
    },
    { body: req.body.body },
  );

  return sendSuccess(res, HTTP_STATUS.OK, { comment });
}

async function deleteComment(req, res) {
  await commentService.deleteComment({
    comment: req.resource,
    authorId: req.user.sub,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Comment deleted successfully',
  });
}

async function getCommentsFeed(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const feedType = req.query.feed || 'new';

  const comments = await commentService.getCommentsFeed({
    feedType,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    comments,
  });
}

async function upvoteComment(req, res) {
  const result = await commentService.voteComment({
    voterId: req.user.sub,
    commentId: req.params.id,
    direction: 1,
  });

  return sendSuccess(res, HTTP_STATUS.OK, result);
}

async function downvoteComment(req, res) {
  const result = await commentService.voteComment({
    voterId: req.user.sub,
    commentId: req.params.id,
    direction: -1,
  });

  return sendSuccess(res, HTTP_STATUS.OK, result);
}

module.exports = {
  createComment: asyncHandler(createComment),
  createReply: asyncHandler(createReply),
  getPostComments: asyncHandler(getPostComments),
  getCommentReplies: asyncHandler(getCommentReplies),
  updateComment: asyncHandler(updateComment),
  deleteComment: asyncHandler(deleteComment),
  getCommentsFeed: asyncHandler(getCommentsFeed),
  upvoteComment: asyncHandler(upvoteComment),
  downvoteComment: asyncHandler(downvoteComment),
};
