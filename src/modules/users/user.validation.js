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
  .refine((value) => ['user', 'admin'].includes(value), {
    message: 'Role must be either user or admin',
  });

const createUserSchema = z
  .object({
    username: usernameRules,
    password: passwordRules('Password'),
    role: roleRules.optional(),
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict();

const updateUserSchema = z
  .object({
    role: roleRules.optional(),
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.role !== undefined ||
      data.displayName !== undefined ||
      data.bio !== undefined ||
      data.avatarUrl !== undefined,
    {
      message: 'At least one field must be provided',
    },
  );

const updateProfileSchema = z
  .object({
    displayName: displayNameRules.optional(),
    bio: bioRules.optional(),
    avatarUrl: avatarUrlRules.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.displayName !== undefined ||
      data.bio !== undefined ||
      data.avatarUrl !== undefined,
    {
      message: 'At least one field must be provided',
    },
  );

const changeUserPasswordSchema = z.object({
  newPassword: passwordRules('newPassword'),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateProfileSchema,
  changeUserPasswordSchema,
};
