const { z } = require('zod');

const bodyRules = z
  .string({
    required_error: 'Comment body is required',
    invalid_type_error: 'Comment must be a string',
  })
  .trim()
  .max(10000, 'Comment must be at most 10000 characters long');

const createCommentSchema = z.object({
  body: bodyRules,
});

const createReplySchema = z.object({
  body: bodyRules,
});

const updateCommentSchema = z.object({
  body: bodyRules,
});

module.exports = {
  createCommentSchema,
  createReplySchema,
  updateCommentSchema,
};
