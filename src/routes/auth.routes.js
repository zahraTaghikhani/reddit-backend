const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');

const validate = require('../middlewares/validate.middleware');
const userSchemas = require('../validators/user/user.validation');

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

module.exports = router;
