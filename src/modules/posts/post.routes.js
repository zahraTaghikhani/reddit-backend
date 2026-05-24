const express = require('express');
const router = express.Router();

const postController = require('./post.controller');

const validate = require('../../middlewares/validate.middleware');
const postSchemas = require('./post.validation');

const authenticate = require('../../middlewares/authenticate.middleware');

router.post(
  '/',
  authenticate,
  validate(postSchemas.createPostSchema),
  postController.createPost,
);

router.get('/feed/new', postController.getNewFeed);

router.get('/:slug', postController.getPostBySlug);

module.exports = router;
