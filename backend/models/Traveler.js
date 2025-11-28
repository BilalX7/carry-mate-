const mongoose = require('mongoose');

const travelerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    currentCountry: {
      type: String,
      required: [true, 'Current country is required'],
      trim: true,
    },
    destinationCountry: {
      type: String,
      required: [true, 'Destination country is required'],
      trim: true,
    },
    travelDateFrom: {
      type: Date,
      required: [true, 'Travel date from is required'],
    },
    travelDateTo: {
      type: Date,
      required: [true, 'Travel date to is required'],
      validate: {
        validator: function (value) {
          return value > this.travelDateFrom;
        },
        message: 'Travel date to must be after travel date from',
      },
    },
    maxSize: {
      type: String,
      required: [true, 'Max size is required'],
      enum: ['small', 'medium', 'large'],
    },
    maxWeight: {
      type: Number,
      required: [true, 'Max weight is required'],
      min: [0.1, 'Max weight must be greater than 0'],
    },
    compensation: {
      type: Number,
      required: [true, 'Compensation is required'],
      min: [0, 'Compensation must be non-negative'],
    },
    spacePhoto: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'completed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
travelerSchema.index({ destinationCountry: 1, status: 1 });
travelerSchema.index({ userId: 1 });

module.exports = mongoose.model('Traveler', travelerSchema);

