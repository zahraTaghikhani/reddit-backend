const express = require('express');
const router = express.Router();

const commentController = require('./comment.controller');

const commentSchemas = require('./comment.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const validate = require('../../middlewares/validate.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

router.post(
  '/:parentCommentId/replies',
  authenticate,
  sanitizeBody,
  validate(commentSchemas.createReplySchema),
  commentController.createReply,
);

router.get('/:commentId/replies', commentController.getCommentReplies);

module.exports = router;
