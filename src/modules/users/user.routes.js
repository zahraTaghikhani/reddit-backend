const express = require('express');
const userControllers = require('./user.controller');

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
  validate(userSchemas.createUserSchema),
  userControllers.createUser,
);

router.get('/me', authenticate, userControllers.getMe);

router.patch(
  '/me',

  authenticate,

  sanitizeBody,

  validate(userSchemas.updateProfileSchema),

  userControllers.updateProfile,
);

router.get('/:username', userControllers.getUserPage);

router.patch(
  '/:username',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate(userSchemas.updateUserSchema),
  userControllers.updateUser,
);

router.patch(
  '/:username/change-password',
  authenticate,
  authorizeRoles('admin'),
  sanitizeBody,
  validate(userSchemas.changeUserPasswordSchema),
  userControllers.changeUserPassword,
);

router.delete('/me', authenticate, userControllers.deleteAccount);

router.delete(
  '/:username',
  authenticate,
  authorizeRoles('admin'),
  userControllers.deleteUser,
);

module.exports = router;
