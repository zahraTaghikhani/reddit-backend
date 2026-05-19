const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');

const validate = require('../../middlewares/validate.middleware');
const userSchemas = require('../../validators/user/user.validation');

const authMiddleware = require('../../middlewares/auth.middleware');

router.post(
  '/register',
  validate(userSchemas.authCredentialsSchema),
  authController.register,
);

router.post(
  '/login',
  validate(userSchemas.authCredentialsSchema),
  authController.login,
);

router.post('/refresh', authController.refreshSession);

router.post('/logout', authController.logout);
router.post('/logout-all', authMiddleware, authController.logoutAll);

router.post(
  '/change-password',
  authMiddleware,
  validate(userSchemas.changePasswordSchema),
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

module.exports = router;
