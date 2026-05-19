const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  // Public session identifier included in access tokens (JWT sid claim)
  sessionId: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    immutable: true,
  },

  // Reference to the user that owns this session
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
    immutable: true,
  },

  // Hashed refresh token stored for security
  refreshTokenHash: {
    type: String,
    required: true,
  },

  // Hashed previours refresh token stored for reuse detection
  previousTokenHash: {
    type: String,
    default: null,
    index: true,
  },

  // When this session was originally created
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },

  // Last time this session was used to authenticate a request
  lastUsedAt: {
    type: Date,
    default: Date.now,
    required: true,
  },

  // Absolute expiration time of the session
  expiresAt: {
    type: Date,
    required: true,
  },
});

SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session = mongoose.model('Session', SessionSchema);

module.exports = Session;
