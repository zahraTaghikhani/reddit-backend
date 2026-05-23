const { z } = require('zod');

const {
  usernameRules,
  passwordRules,
} = require('../../shared/validation/common.validation');

const authCredentialsSchema = z
  .object({
    username: usernameRules,
    password: passwordRules('Password'),
  })
  .strict();

const changePasswordSchema = z
  .object({
    currentPassword: passwordRules('Current password'),
    newPassword: passwordRules('New password'),
  })
  .strict();

module.exports = {
  authCredentialsSchema,
  changePasswordSchema,
};
