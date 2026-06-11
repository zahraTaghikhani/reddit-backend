const express = require('express');
const userControllers = require('./user.controller');
const postController = require('../posts/post.controller');

const router = express.Router();

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

const validate = require('../../middlewares/validate.middleware');
const userSchemas = require('./user.validation');

router.get('/:username', userControllers.getUserByUsername);
// router.get('/:id/posts', postController.getPostsByAuthorId);

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate(userSchemas.createUserSchema),
  userControllers.createUser,
);

router.patch(
  '/:username',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate(userSchemas.updateUserSchema),
  userControllers.updateUser,
);

module.exports = router;
