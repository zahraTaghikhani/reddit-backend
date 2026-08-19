require('dotenv').config();
const { z } = require('zod');

const envSchema = z.object({
  PORT: z.coerce.number().int().positive(),

  MONGO_URI_DEV: z.string().min(1),
  MONGO_URI_TEST: z.string().min(1),
  MONGO_URI_PROD: z.string().min(1),

  NODE_ENV: z.enum(['development', 'test', 'production']),

  SECRET_ACCESS_KEY: z.string().min(32),
  ACCESS_EXPIRY: z.string().min(1),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    'Environment variable validation failed:',
    result.error.flatten().fieldErrors,
  );

  process.exit(1);
}

module.exports = result.data;
