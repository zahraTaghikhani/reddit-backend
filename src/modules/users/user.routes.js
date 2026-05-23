const express = require('express');
const userControllers = require('./user.controller');

const userRouter = express.Router();

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeRoles = require('../../middlewares/authorizeRoles.middleware');

const validate = require('../../middlewares/validate.middleware');
const userSchemas = require('./user.validation');

userRouter.get('/:id', userControllers.getUserById);
userRouter.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validate(userSchemas.createUserSchema),

  userControllers.createUser,
);

module.exports = userRouter;
