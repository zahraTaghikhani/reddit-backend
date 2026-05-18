const express = require('express');
const userControllers = require('../controllers/user.controller');

const userRouter = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/authorizeRoles.middleware');

const validate = require('../middlewares/validate.middleware');
const userSchemas = require('../validators/user/user.validation');

userRouter.get('/:id', userControllers.getUserById);
userRouter.post(
  '/',
  authMiddleware,
  authorizeRoles('admin'),
  validate(userSchemas.createUserSchema),

  userControllers.createUser,
);

module.exports = userRouter;
