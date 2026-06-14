const mongoose = require('mongoose');

const communityMembershipSchema = new mongoose.Schema({
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true,
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  joinedAt: {
    type: Date,
    default: Date.now,
  },
});

communityMembershipSchema.index(
  { communityId: 1, userId: 1 },
  { unique: true },
);

module.exports = mongoose.model(
  'CommunityMembership',
  communityMembershipSchema,
);
