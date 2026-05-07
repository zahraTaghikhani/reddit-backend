const { z } = require('zod');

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

module.exports = { createUserSchema };
