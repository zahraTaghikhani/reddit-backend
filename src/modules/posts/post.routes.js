const express = require('express');
const router = express.Router();

const Post = require('./post.model');

const postController = require('./post.controller');
const commentController = require('../comments/comment.controller');

const postSchemas = require('./post.validation');
const commentSchemas = require('../comments/comment.validation');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const validate = require('../../middlewares/validate.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');
const { query } = require('express');

router.post(
  '/',
  authenticate,
  sanitizeBody,
  validate({ body: postSchemas.createPostSchema }),
  postController.createPost,
);

router.post(
  '/:postId/comments',
  authenticate,
  sanitizeBody,
  validate({ body: commentSchemas.createCommentSchema }),
  commentController.createComment,
);

router.post('/:id/upvote', authenticate, postController.upvotePost);
router.post('/:id/downvote', authenticate, postController.downvotePost);

router.get(
  '/',
  validate({ query: postSchemas.postsFeedSchema }),
  postController.getPostsFeed,
);
router.get('/:id', postController.getPostById);
router.get(
  '/:postId/comments',
  validate({ query: cursorPaginationSchema }),
  commentController.getPostComments,
);

router.patch(
  '/:id',
  authenticate,
  authorizeResourceAccess(Post, 'authorId'),
  sanitizeBody,
  validate({ body: postSchemas.updatePostSchema }),
  postController.updatePost,
);

router.delete(
  '/:id',
  authenticate,
  authorizeResourceAccess(Post, 'authorId'),
  postController.deletePostByAuthor,
);

router.delete(
  '/:id/remove',
  authenticate,
  postController.removePostByCommunity,
);
module.exports = router;
