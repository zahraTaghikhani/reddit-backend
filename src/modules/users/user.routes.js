const express = require('express');
const userControllers = require('./user.controller');
const followController = require('../follows/follow.controller');

const router = express.Router();

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

const validate = require('../../middlewares/validate.middleware');
const userSchemas = require('./user.validation');

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate({ body: userSchemas.createUserSchema }),
  userControllers.createUser,
);

router.post('/:username/follow', authenticate, followController.followUser);
router.delete('/:username/follow', authenticate, followController.unfollowUser);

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
  userControllers.getMyJoinedCommunities,
);

router.delete('/me', authenticate, userControllers.deleteAccount);

// User public resources
router.get('/:username/communities', userControllers.getUserJoinedCommunities);

router.get('/:username', userControllers.getUserPage);

router.get('/:username/followers', followController.getUserFollowers);
router.get('/:username/followings', followController.getUserFollowings);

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
