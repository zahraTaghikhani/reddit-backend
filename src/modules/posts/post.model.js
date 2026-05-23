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

    // communityId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: 'Community',
    //   required: true,
    //   index: true,
    // },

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
      default: '',
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    postType: {
      type: String,
      enum: ['text'],
      default: 'text',
    },

    // Visibility / Moderation
    visibility: {
      type: String,
      enum: ['public', 'hidden', 'deleted'],
      default: 'public',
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

    commentCount: {
      type: Number,
      default: 0,
      min: 0,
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
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const Post = mongoose.model('Post', PostSchema);

module.exports = Post;
