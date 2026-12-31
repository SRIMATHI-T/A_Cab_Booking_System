const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle ID is required'],
    },
    pickupLocation: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
      minlength: [2, 'Pickup location must be at least 2 characters long'],
      maxlength: [200, 'Pickup location cannot exceed 200 characters'],
    },
    dropLocation: {
      type: String,
      required: [true, 'Drop location is required'],
      trim: true,
      minlength: [2, 'Drop location must be at least 2 characters long'],
      maxlength: [200, 'Drop location cannot exceed 200 characters'],
    },
    journeyDate: {
      type: Date,
      required: [true, 'Journey date is required'],
    },
    journeyTime: {
      type: String,
      required: [true, 'Journey time is required'],
      trim: true,
    },
    distance: {
      type: Number,
      required: [true, 'Distance is required'],
      min: [1, 'Distance must be at least 1 km'],
      max: [5000, 'Distance cannot exceed 5000 km'],
    },
    estimatedFare: {
      type: Number,
      required: [true, 'Estimated fare is required'],
      min: [0, 'Estimated fare cannot be negative'],
    },
    bookingStatus: {
      type: String,
      enum: {
        values: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        message: 'Booking status must be Pending, Confirmed, Completed, or Cancelled',
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ vehicleId: 1, journeyDate: 1 });
bookingSchema.index({ bookingStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
