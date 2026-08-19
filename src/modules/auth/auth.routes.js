const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');

const validate = require('../../middlewares/validate.middleware');
const authSchemas = require('./auth.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

router.post(
  '/register',
  sanitizeBody,
  validate({ body: authSchemas.registerSchema }),
  authController.register,
);

router.post(
  '/login',
  sanitizeBody,
  validate({ body: authSchemas.loginSchema }),
  authController.login,
);

router.post('/refresh', authController.refreshSession);

router.post('/logout', authController.logout);
router.post('/logout-all', authenticate, authController.logoutAll);

router.post(
  '/change-password',
  authenticate,
  sanitizeBody,
  validate({ body: authSchemas.changePasswordSchema }),
  authController.changePassword,
);

router.get('/protected-route', authenticate, (req, res) => {
  console.info('You are authenticated');

  res.status(200).json({
    success: true,
    data: { message: 'You are authenticated' },
    error: null,
  });
});

router.get('/admin-only', authenticate, authorizeRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'Admin access granted',
    },
    error: null,
  });
});

module.exports = router;
