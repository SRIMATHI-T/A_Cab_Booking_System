const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

const VALID_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

/**
 * @desc    Get admin dashboard summary metrics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalVehicles,
      availableVehicles,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      revenueResult,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ availabilityStatus: 'Available' }),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: 'Pending' }),
      Booking.countDocuments({ bookingStatus: 'Confirmed' }),
      Booking.countDocuments({ bookingStatus: 'Completed' }),
      Booking.countDocuments({ bookingStatus: 'Cancelled' }),
      Booking.aggregate([
        { $match: { bookingStatus: 'Completed' } },
        { $group: { _id: null, total: { $sum: '$estimatedFare' } } },
      ]),
      Booking.find()
        .populate('userId', 'name email phone')
        .populate('vehicleId', 'vehicleName vehicleType registrationNumber pricePerKm')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCustomers,
        totalVehicles,
        availableVehicles,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registered users with their booking counts
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const [users, bookingCounts] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }),
      Booking.aggregate([
        {
          $group: {
            _id: '$userId',
            bookingCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const countMap = new Map();
    bookingCounts.forEach((item) => {
      countMap.set(item._id.toString(), item.bookingCount);
    });

    const usersWithStats = users.map((user) => ({
      ...user.toObject(),
      bookingCount: countMap.get(user._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      count: usersWithStats.length,
      data: usersWithStats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings across all users
 * @route   GET /api/admin/bookings
 * @access  Private/Admin
 */
const getAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && status !== 'All' && VALID_STATUSES.includes(status)) {
      filter.bookingStatus = status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'name email phone role')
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
 * @desc    Update booking status (Admin)
 * @route   PUT /api/admin/bookings/:id/status
 * @access  Private/Admin
 */
const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus } = req.body;

    if (!bookingStatus || !VALID_STATUSES.includes(bookingStatus)) {
      res.status(400);
      throw new Error(`Invalid booking status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    booking.bookingStatus = bookingStatus;
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name email phone role')
      .populate(
        'vehicleId',
        'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image availabilityStatus'
      );

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${bookingStatus}`,
      data: updatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllBookings,
  updateBookingStatus,
};
