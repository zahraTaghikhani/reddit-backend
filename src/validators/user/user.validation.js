const { z } = require('zod');

const authCredentialsSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters long')
      .max(30, 'Username must be at most 30 characters long')
      .regex(
        /^[a-z0-9_]+$/,
        'Username can only contain lowercase letters, numbers, and underscores',
      )
      .transform((v) => v.toLowerCase()),

    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must be at most 128 characters long'),
  })
  .strict();

const createUserSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3)
      .max(30)
      .regex(/^[a-z0-9_]+$/)
      .transform((v) => v.toLowerCase()),

    password: z.string().min(8).max(128),

    role: z.enum(['user', 'admin']).optional(),
  })
  .strict();

module.exports = { createUserSchema, authCredentialsSchema };
