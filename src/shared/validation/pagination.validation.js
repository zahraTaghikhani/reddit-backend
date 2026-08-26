const { z } = require('zod');
const mongoose = require('mongoose');

// --------------------------------------------------
// REQUEST VALIDATION
// --------------------------------------------------

// Validate incoming cursor (opaque string) and limit.
const cursorPaginationSchema = z.object({
  cursor: z
    .string({
      invalid_type_error: 'Cursor must be a string',
    })
    .optional(),

  limit: z.coerce
    .number({ invalid_type_error: 'Limit must be a number' })
    .int('Limit must be an integer')
    .positive('Limit must be positive')
    .max(100, 'Limit cannot exceed 100')
    .default(20),
});

// --------------------------------------------------
// Cursor validation
// --------------------------------------------------

const objectIdSchema = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Invalid cursor ID');

const createdAtCursorSchema = z.strictObject({
  v: z.literal(1),

  sort: z.literal('createdAtDesc'),

  values: z.strictObject({
    createdAt: z.coerce.date(),
  }),

  id: objectIdSchema,
});

const createdAtAscCursorSchema = z.strictObject({
  v: z.literal(1),

  sort: z.literal('createdAtAsc'),

  values: z.strictObject({
    createdAt: z.coerce.date(),
  }),

  id: objectIdSchema,
});

const joinedAtCursorSchema = z.strictObject({
  v: z.literal(1),

  sort: z.literal('joinedAtDesc'),

  values: z.strictObject({
    joinedAt: z.coerce.date(),
  }),

  id: objectIdSchema,
});

const followedAtCursorSchema = z.strictObject({
  v: z.literal(1),

  sort: z.literal('followedAtDesc'),

  values: z.strictObject({
    followedAt: z.coerce.date(),
  }),

  id: objectIdSchema,
});

const lastActivityAtCursorSchema = z.strictObject({
  v: z.literal(1),

  sort: z.literal('lastActivityAtDesc'),

  values: z.strictObject({
    lastActivityAt: z.coerce.date(),
  }),

  id: objectIdSchema,
});

const cursorSchemas = {
  createdAtDesc: createdAtCursorSchema,
  createdAtAsc: createdAtAscCursorSchema,
  joinedAtDesc: joinedAtCursorSchema,
  followedAtDesc: followedAtCursorSchema,
  lastActivityAtDesc: lastActivityAtCursorSchema,
};

module.exports = {
  cursorPaginationSchema,
  cursorSchemas,
};
