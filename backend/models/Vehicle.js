const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    vehicleName: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
      minlength: [2, 'Vehicle name must be at least 2 characters long'],
      maxlength: [80, 'Vehicle name cannot exceed 80 characters'],
    },
    vehicleType: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: {
        values: ['Mini', 'Sedan', 'SUV', 'Luxury'],
        message: 'Vehicle type must be Mini, Sedan, SUV, or Luxury',
      },
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [
        /^[A-Z0-9-]{4,20}$/,
        'Please provide a valid registration number',
      ],
    },
    seatingCapacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Seating capacity must be at least 1'],
      max: [12, 'Seating capacity cannot exceed 12'],
    },
    pricePerKm: {
      type: Number,
      required: [true, 'Price per km is required'],
      min: [1, 'Price per km must be greater than 0'],
    },
    image: {
      type: String,
      required: [true, 'Vehicle image URL or path is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Vehicle description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    availabilityStatus: {
      type: String,
      enum: {
        values: ['Available', 'Unavailable', 'Maintenance'],
        message: 'Availability status must be Available, Unavailable, or Maintenance',
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
