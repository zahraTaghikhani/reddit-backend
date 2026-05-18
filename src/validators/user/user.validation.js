const { z } = require('zod');

const usernameRules = z
  .string({
    required_error: 'Username is required',
    invalid_type_error: 'Username must be a string',
  })
  .trim()
  .min(1, 'Username is required')
  .min(3, 'Username must be at least 3 characters long')
  .max(30, 'Username must be at most 30 characters long')
  .regex(
    /^[a-z0-9_]+$/,
    'Username can only contain lowercase letters, numbers, and underscores',
  )
  .transform((v) => v.toLowerCase());

const passwordRules = (label) =>
  z
    .string({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a string`,
    })
    .min(1, `${label} is required`)
    .min(8, `${label} must be at least 8 characters long`)
    .max(128, `${label} must be at most 128 characters long`);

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

const authCredentialsSchema = z.object({
  username: usernameRules,
  password: passwordRules('Password'),
});

const createUserSchema = authCredentialsSchema.extend({
  role: roleRules,
});

const changePasswordSchema = z.object({
  currentPassword: passwordRules('Current password'),
  newPassword: passwordRules('New password'),
});

module.exports = {
  createUserSchema,
  authCredentialsSchema,
  changePasswordSchema,
};
