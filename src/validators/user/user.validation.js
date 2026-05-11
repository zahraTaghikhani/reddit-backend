const { z } = require('zod');

const usernameSchema = z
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

const passwordSchema = z
  .string({
    required_error: 'Password is required',
    invalid_type_error: 'Password must be a string',
  })
  .min(1, 'Password is required')
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters long');

const roleSchema = z
  .string({
    invalid_type_error: 'Role must be a string',
  })
  .trim()
  .min(1, 'Role cannot be empty')
  .refine((value) => ['user', 'admin'].includes(value), {
    message: 'Role must be either user or admin',
  })
  .optional();

const authCredentialsSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
  })
  .strict();

const createUserSchema = authCredentialsSchema.extend({
  role: roleSchema,
});

module.exports = { createUserSchema, authCredentialsSchema };
