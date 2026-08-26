const { z } = require('zod');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

const nameRules = z
  .string({
    required_error: 'Community name is required',
    invalid_type_error: 'Community name must be a string',
  })
  .trim()
  .min(3, 'Community name must be at least 3 characters long')
  .max(30, 'Community name must be at most 30 characters long')
  .regex(/^[a-zA-Z0-9]+$/, 'Only English letters and numbers are allowed');

const descriptionRules = z
  .string({
    invalid_type_error: 'Description must be a string',
  })
  .trim()
  .min(8, 'Description must be at least 8 characters long')
  .max(500, 'Description must be at most 500 characters long');

const bannerRules = z
  .string({
    invalid_type_error: 'Banner must be a string',
  })
  .trim()
  .url('Banner must be a valid URL');

const createCommunitySchema = z
  .object({
    name: nameRules,
    description: descriptionRules.optional(),
    banner: bannerRules.optional(),
  })
  .strict();

const updateCommunitySchema = z
  .object({
    description: descriptionRules.optional(),
    banner: bannerRules.optional(),
  })
  .strict()
  .refine(
    (data) => data.description !== undefined || data.banner !== undefined,
    {
      message: 'At least one field (description or banner) must be provided',
    },
  );

const communityFeedSchema = z
  .object({
    feed: z.enum(['new', 'old', 'active']).default('new'),
  })
  .merge(cursorPaginationSchema)
  .strict();

module.exports = {
  createCommunitySchema,
  updateCommunitySchema,
  communityFeedSchema,
};
