const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    voterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    targetType: {
      type: String,
      enum: ['post', 'comment'],
      required: true,
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    value: {
      type: Number,
      enum: [1, -1],
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

voteSchema.index(
  {
    voterId: 1,
    targetType: 1,
    targetId: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model('Vote', voteSchema);
