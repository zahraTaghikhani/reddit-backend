const { z } = require('zod');

const {
  usernameRules,
  passwordRules,
  displayNameRules,
  bioRules,
  avatarUrlRules,
} = require('../../shared/validation/common.validation');

const registerSchema = z
  .object({
    username: usernameRules,
    password: passwordRules('Password'),
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict();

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
  registerSchema,
};
