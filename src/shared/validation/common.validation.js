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

const displayNameRules = z
  .string({ invalid_type_error: 'Display name must be a string' })
  .max(50, 'Display name cannot exceed 50 characters');

const bioRules = z
  .string({ invalid_type_error: 'Bio must be a string' })
  .max(500, 'Bio cannot exceed 500 characters');

const avatarUrlRules = z
  .string({ invalid_type_error: 'Avatar url must be a string' })
  .url('Avatar URL must be a valid URL');

module.exports = {
  usernameRules,
  passwordRules,
  displayNameRules,
  bioRules,
  avatarUrlRules,
};
