const express = require('express');
const userControllers = require('../../controllers/user.controller');

const userRouter = express.Router();

const validate = require('../../middlewares/validate.middleware');

const userSchemas = require('../../validators/user/user.validation');

userRouter.get('/:id', userControllers.getUserById);
userRouter.post(
  '/',
  validate(userSchemas.createUserSchema),
  userControllers.createUser,
);

module.exports = userRouter;
