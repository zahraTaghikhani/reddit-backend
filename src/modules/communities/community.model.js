const mongoose = require('mongoose');
const { minLength } = require('zod/v4');

const communitySchema = new mongoose.Schema(
  {
    // Core Content
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-zA-Z0-9]+$/,
    },

    nameKey: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    banner: {
      type: String,
      trim: true,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      minLength: 8,
      maxlength: 500,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    memberCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Visibility / Moderation
    visibility: {
      type: String,
      enum: ['public', 'deleted'],
      default: 'public',
      index: true,
    },

    // Activity
    deletedAt: {
      type: Date,
      default: null,
    },

    editedAt: {
      type: Date,
      default: null,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
    },

    // Engagement Metrics
    postCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

communitySchema.index({ createdAt: -1 });
communitySchema.index({ lastActivityAt: -1 });

module.exports = mongoose.model('Community', communitySchema);
