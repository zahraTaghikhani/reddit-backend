const { z } = require('zod');

const titleRules = z
  .string({
    required_error: 'Title is required',
    invalid_type_error: 'Title must be a string',
  })
  .trim()
  .min(1, 'Title is required')
  .min(3, 'Title must be at least 3 characters long')
  .max(300, 'Title must be at most 300 characters long');

const bodyRules = z
  .string({
    invalid_type_error: 'Post content must be a string',
  })
  .trim()
  .max(20000, 'Post content must be at most 20000 characters long')
  .optional();

const createPostSchema = z
  .object({
    title: titleRules,
    body: bodyRules,
  })
  .strict();

const updatePostSchema = z
  .object({
    title: titleRules.optional(),
    body: bodyRules.optional(),
  })
  .strict()
  .refine((data) => data.title !== undefined || data.body !== undefined, {
    message: 'At least one field must be provided',
  });

module.exports = {
  createPostSchema,
  updatePostSchema,
};
