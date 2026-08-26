const express = require('express');

const router = express.Router();

const userControllers = require('./user.controller');
const followController = require('../follows/follow.controller');

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');
const validate = require('../../middlewares/validate.middleware');

const userSchemas = require('./user.validation');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

// User creation
router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate({ body: userSchemas.createUserSchema }),
  userControllers.createUser,
);

// Current user
router.get('/me', authenticate, userControllers.getMe);

router.patch(
  '/me',
  authenticate,
  sanitizeBody,
  validate({ body: userSchemas.updateProfileSchema }),
  userControllers.updateProfile,
);

router.get(
  '/me/communities',
  authenticate,
  validate({ query: cursorPaginationSchema }),
  userControllers.getMyJoinedCommunities,
);

router.delete('/me', authenticate, userControllers.deleteAccount);

// Public user resources
router.get('/:username', userControllers.getUserByUsername);

router.get(
  '/:username/posts',
  validate({ query: cursorPaginationSchema }),
  userControllers.getUserPosts,
);

router.get(
  '/:username/communities',
  validate({ query: cursorPaginationSchema }),
  userControllers.getUserJoinedCommunities,
);

router.get(
  '/:username/followers',
  validate({ query: cursorPaginationSchema }),
  followController.getUserFollowers,
);

router.get(
  '/:username/followings',
  validate({ query: cursorPaginationSchema }),
  followController.getUserFollowings,
);

router.post('/:username/follow', authenticate, followController.followUser);

router.delete('/:username/follow', authenticate, followController.unfollowUser);

// Admin actions
router.patch(
  '/:username/change-password',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate({ body: userSchemas.changeUserPasswordSchema }),
  userControllers.changeUserPassword,
);

router.patch(
  '/:username',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate({ body: userSchemas.updateUserSchema }),
  userControllers.updateUser,
);

router.delete(
  '/:username',
  authenticate,
  authorizeRoles('admin'),
  userControllers.deleteUser,
);

module.exports = router;
