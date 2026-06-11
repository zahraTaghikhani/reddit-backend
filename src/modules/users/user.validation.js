const { z } = require('zod');

const {
  usernameRules,
  passwordRules,
  displayNameRules,
  bioRules,
  avatarUrlRules,
} = require('../../shared/validation/common.validation');

const roleRules = z
  .string({
    required_error: 'Role is required',
    invalid_type_error: 'Role must be a string',
  })
  .trim()
  .min(1, 'Role cannot be empty')
  .refine((value) => ['user', 'admin'].includes(value), {
    message: 'Role must be either user or admin',
  })
  .optional();

const createUserSchema = z
  .object({
    username: usernameRules,
    password: passwordRules('Password'),
    role: roleRules,
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict();

const updateUserSchema = z.object({
  role: roleRules,
  displayName: displayNameRules.optional(),
  bio: bioRules.optional(),
  avatarUrl: avatarUrlRules.optional(),
});

const updateProfileSchema = z
  .object({
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict();

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateProfileSchema,
};
