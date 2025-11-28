const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const matchSchema = new mongoose.Schema(
  {
    travelerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Traveler',
      required: [true, 'Traveler ID is required'],
    },
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester ID is required'],
    },
    packageRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PackageRequest',
      required: [true, 'Package request ID is required'],
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['suggested', 'accepted', 'rejected', 'completed'],
      default: 'suggested',
    },
    negotiatedPrice: {
      type: Number,
      default: null,
    },
    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
matchSchema.index({ travelerId: 1, status: 1 });
matchSchema.index({ requesterId: 1, status: 1 });
matchSchema.index({ packageRequestId: 1 });

module.exports = mongoose.model('Match', matchSchema);

