const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
  {
    // Ownership
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      required: true,
      index: true,
    },

    // Core Content
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 300,
    },

    body: {
      type: String,
      trim: true,
      maxlength: 20000,
      default: null,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    postType: {
      type: String,
      enum: ['text'],
      default: 'text',
    },

    // Status
    status: {
      type: String,
      enum: ['active', 'deleted', 'removed'],
      default: 'active',
      index: true,
    },

    // Engagement Metrics
    score: {
      type: Number,
      default: 0,
      index: true,
    },

    upvoteCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    downvoteCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    topLevelCommentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    commentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Activity
    statusChangedAt: {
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
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const Post = mongoose.model('Post', PostSchema);

module.exports = Post;
