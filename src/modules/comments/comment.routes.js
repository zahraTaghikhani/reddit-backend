const express = require('express');
const router = express.Router();

const Comment = require('./comment.model');

const commentController = require('./comment.controller');

const commentSchemas = require('./comment.validation');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const validate = require('../../middlewares/validate.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');

router.post(
  '/:commentId/replies',
  authenticate,
  sanitizeBody,
  validate({ body: commentSchemas.createReplySchema }),
  commentController.createReply,
);

router.post('/:id/upvote', authenticate, commentController.upvoteComment);
router.post('/:id/downvote', authenticate, commentController.downvoteComment);

router.get(
  '/',
  validate({ qurey: commentSchemas.commentsFeedSchema }),
  commentController.getCommentsFeed,
);

router.get(
  '/:commentId/replies',
  validate({ query: cursorPaginationSchema }),
  commentController.getCommentReplies,
);

router.patch(
  '/:id',
  authenticate,
  authorizeResourceAccess(Comment, 'authorId'),
  sanitizeBody,
  validate({ body: commentSchemas.updateCommentSchema }),
  commentController.updateComment,
);

router.delete(
  '/:id',
  authenticate,
  authorizeResourceAccess(Comment, 'authorId'),
  commentController.deleteComment,
);

module.exports = router;
