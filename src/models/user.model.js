const mongoose = require('mongoose');

const bcryptUtil = require('../utils/bcrypt.util');

const SessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { _id: false },
);

const UserSchema = new mongoose.Schema({
  // Core identity
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    match: /^[a-z0-9_]+$/,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },

  // Authorization
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },

  // Moderation flag: suspended users cannot authenticate
  isSuspended: {
    type: Boolean,
    default: false,
  },

  // Brute-force protection
  failedLoginAttempts: {
    type: Number,
    default: 0,
    min: 0,
  },

  // Account is locked until this time after too many failed attempts
  lockUntil: {
    type: Date,
    default: null,
  },

  // Successful login metadata
  lastLoginAt: {
    type: Date,
    default: null,
  },

  // Refresh-token based session management (per device)
  sessions: {
    type: [SessionSchema],
    default: [],
  },
});

UserSchema.methods.isValidPassword = async function (password) {
  return bcryptUtil.compareRawDataWithHashedVersion(
    password,
    this.passwordHash,
  );
};

const User = mongoose.model('User', UserSchema);

module.exports = User;
