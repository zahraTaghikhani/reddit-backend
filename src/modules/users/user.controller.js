const asyncHandler = require('express-async-handler');

const userService = require('./user.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

async function createUser(req, res) {
  const safeUser = await userService.createUser(req.body);

  return sendSuccess(res, HTTP_STATUS.CREATED, { user: safeUser });
}

async function getUserById(req, res) {
  const safeUser = await userService.getUserById(req.params.id);

  return sendSuccess(res, HTTP_STATUS.OK, { user: safeUser });
}

module.exports = {
  createUser: asyncHandler(createUser),
  getUserById: asyncHandler(getUserById),
};
