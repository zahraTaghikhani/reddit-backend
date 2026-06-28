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
    parentCommentId: req.params.parentCommentId,
    body: req.body.body,
  });

  return sendSuccess(res, HTTP_STATUS.CREATED, { reply });
}

module.exports = {
  createComment: asyncHandler(createComment),
  createReply: asyncHandler(createReply),
};
