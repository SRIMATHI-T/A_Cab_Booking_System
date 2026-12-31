const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const calculateFare = require('../utils/calculateFare');

/**
 * @desc    Create a new cab booking (fare strictly calculated on backend)
 * @route   POST /api/bookings
 * @access  Private
 */
const createBooking = async (req, res, next) => {
  try {
    const { vehicleId, pickupLocation, dropLocation, journeyDate, journeyTime, distance } =
      req.body;

    if (!vehicleId || !pickupLocation || !dropLocation || !journeyDate || !journeyTime || !distance) {
      res.status(400);
      throw new Error('Please fill in all required booking details');
    }

    const numericDistance = Number(distance);
    if (!Number.isFinite(numericDistance) || numericDistance < 1 || numericDistance > 5000) {
      res.status(400);
      throw new Error('Distance must be a valid number between 1 and 5000 km');
    }

    if (pickupLocation.trim().toLowerCase() === dropLocation.trim().toLowerCase()) {
      res.status(400);
      throw new Error('Pickup location and drop location cannot be the same');
    }

    const parsedDate = new Date(journeyDate);
    if (Number.isNaN(parsedDate.getTime())) {
      res.status(400);
      throw new Error('Please provide a valid journey date');
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (parsedDate < todayStart) {
      res.status(400);
      throw new Error('Journey date cannot be in the past');
    }

    // Validate vehicle exists and is available
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      res.status(404);
      throw new Error('Selected vehicle not found');
    }

    if (vehicle.availabilityStatus !== 'Available') {
      res.status(400);
      throw new Error(
        `This vehicle is currently ${vehicle.availabilityStatus.toLowerCase()} and cannot be booked`
      );
    }

    // Always compute fare on backend to prevent tampering
    const estimatedFare = calculateFare(numericDistance, vehicle.pricePerKm);

    const booking = await Booking.create({
      userId: req.user._id,
      vehicleId: vehicle._id,
      pickupLocation: pickupLocation.trim(),
      dropLocation: dropLocation.trim(),
      journeyDate: parsedDate,
      journeyTime: journeyTime.trim(),
      distance: numericDistance,
      estimatedFare,
      bookingStatus: 'Pending',
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name email phone')
      .populate(
        'vehicleId',
        'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image availabilityStatus'
      );

    res.status(201).json({
      success: true,
      message: 'Cab booked successfully',
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get bookings for the currently logged-in user
 * @route   GET /api/bookings/my-bookings
 * @access  Private
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate(
        'vehicleId',
        'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image availabilityStatus'
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single booking details (owner or admin only)
 * @route   GET /api/bookings/:id
 * @access  Private
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email phone role')
      .populate(
        'vehicleId',
        'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image description availabilityStatus'
      );

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = booking.userId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an eligible booking (Pending or Confirmed)
 * @route   PUT /api/bookings/:id/cancel
 * @access  Private
 */
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = booking.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to cancel this booking');
    }

    if (booking.bookingStatus === 'Cancelled') {
      res.status(400);
      throw new Error('This booking is already cancelled');
    }

    if (booking.bookingStatus === 'Completed') {
      res.status(400);
      throw new Error('Completed bookings cannot be cancelled');
    }

    booking.bookingStatus = 'Cancelled';
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name email phone')
      .populate(
        'vehicleId',
        'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image availabilityStatus'
      );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
