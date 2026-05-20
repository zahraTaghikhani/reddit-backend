const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');

const validate = require('../../middlewares/validate.middleware');
const authSchemas = require('./auth.validation');

const authMiddleware = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');

router.post(
  '/register',
  validate(authSchemas.authCredentialsSchema),
  authController.register,
);

router.post(
  '/login',
  validate(authSchemas.authCredentialsSchema),
  authController.login,
);

router.post('/refresh', authController.refreshSession);

router.post('/logout', authController.logout);
router.post('/logout-all', authMiddleware, authController.logoutAll);

router.post(
  '/change-password',
  authMiddleware,
  validate(authSchemas.changePasswordSchema),
  authController.changePassword,
);

router.get('/protected-route', authMiddleware, (req, res) => {
  console.info('You are authenticated');

  res.status(200).json({
    success: true,
    data: { message: 'You are authenticated' },
    error: null,
  });
});

router.get(
  '/admin-only',
  authMiddleware,
  authorizeRoles('admin'),
  (req, res) => {
    res.status(200).json({
      success: true,
      data: {
        message: 'Admin access granted',
      },
      error: null,
    });
  },
);

module.exports = router;
