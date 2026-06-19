const mongoose = require('mongoose');

const bcryptUtil = require('../../shared/security/bcrypt.util');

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

  displayName: {
    type: String,
    trim: true,
    maxlength: 50,
    default: null,
  },

  bio: {
    type: String,
    trim: true,
    maxlength: 500,
    default: null,
  },

  avatarUrl: {
    type: String,
    trim: true,
    default: null,
  },

  postCount: {
    type: Number,
    default: 0,
    min: 0,
  },

  passwordHash: {
    type: String,
    required: true,
  },

  // Membership
  joinedCommunityCount: {
    type: Number,
    default: 0,
    min: 0,
  },

  // Following
  followingCount: {
    type: Number,
    default: 0,
    min: 0,
  },

  followerCount: {
    type: Number,
    default: 0,
    min: 0,
  },

  // Account metadate
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },

  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },

  deactivatedAt: {
    type: Date,
    default: null,
  },

  // Authorization
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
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
});

UserSchema.methods.isValidPassword = async function (password) {
  return bcryptUtil.compareRawDataWithHashedVersion(
    password,
    this.passwordHash,
  );
};

const User = mongoose.model('User', UserSchema);

module.exports = User;
