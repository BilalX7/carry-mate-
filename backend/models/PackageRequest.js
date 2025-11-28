const mongoose = require('mongoose');

const packageRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    itemDescription: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
    },
    originCountry: {
      type: String,
      required: [true, 'Origin country is required'],
      trim: true,
    },
    destinationCountry: {
      type: String,
      required: [true, 'Destination country is required'],
      trim: true,
    },
    packageSize: {
      type: String,
      required: [true, 'Package size is required'],
      enum: ['small', 'medium', 'large'],
    },
    packageWeight: {
      type: Number,
      required: [true, 'Package weight is required'],
      min: [0.1, 'Package weight must be greater than 0'],
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [0, 'Budget must be non-negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'matched', 'in_transit', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
packageRequestSchema.index({ destinationCountry: 1, originCountry: 1, status: 1 });
packageRequestSchema.index({ userId: 1 });

module.exports = mongoose.model('PackageRequest', packageRequestSchema);

