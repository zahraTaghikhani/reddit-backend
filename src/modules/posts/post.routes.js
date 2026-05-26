const express = require('express');
const router = express.Router();

const Post = require('./post.model');

const postController = require('./post.controller');

const postSchemas = require('./post.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const validate = require('../../middlewares/validate.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');

router.post(
  '/',
  authenticate,
  validate(postSchemas.createPostSchema),
  postController.createPost,
);

router.get('/feed/new', postController.getNewFeed);
router.get('/:slug', postController.getPostBySlug);

router.patch(
  '/:id',
  authenticate,
  authorizeResourceAccess(Post),
  validate(postSchemas.updatePostSchema),
  postController.updatePost,
);

router.delete(
  '/:id',
  authenticate,
  authorizeResourceAccess(Post),
  postController.deletePost,
);

module.exports = router;
