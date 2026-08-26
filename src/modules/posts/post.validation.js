const { z } = require('zod');
const mongoose = require('mongoose');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

const titleRules = z
  .string({
    required_error: 'Title is required',
    invalid_type_error: 'Title must be a string',
  })
  .trim()
  .min(3, 'Title must be at least 3 characters long')
  .max(300, 'Title must be at most 300 characters long');

const bodyRules = z
  .string({
    invalid_type_error: 'Post content must be a string',
  })
  .trim()
  .max(20000, 'Post content must be at most 20000 characters long');

const communityIdRules = z
  .string({
    required_error: 'Community is required',
    invalid_type_error: 'Community must be a string',
  })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid communityId',
  });

const createPostSchema = z

  .object({
    title: titleRules,
    body: bodyRules.optional(),
    communityId: communityIdRules,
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

const postsFeedSchema = z
  .object({
    feed: z.enum(['new', 'old', 'active']).default('new'),
  })
  .merge(cursorPaginationSchema)
  .strict();

module.exports = {
  createPostSchema,
  updatePostSchema,
  postsFeedSchema,
};
