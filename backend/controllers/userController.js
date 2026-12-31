const User = require('../models/User');
const Booking = require('../models/Booking');

/**
 * @desc    Get authenticated user's profile along with booking summary
 * @route   GET /api/users/profile
 * @access  Private
 */
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const [totalBookings, pendingBookings, confirmedBookings, completedBookings, cancelledBookings] =
      await Promise.all([
        Booking.countDocuments({ userId: user._id }),
        Booking.countDocuments({ userId: user._id, bookingStatus: 'Pending' }),
        Booking.countDocuments({ userId: user._id, bookingStatus: 'Confirmed' }),
        Booking.countDocuments({ userId: user._id, bookingStatus: 'Completed' }),
        Booking.countDocuments({ userId: user._id, bookingStatus: 'Cancelled' }),
      ]);

    res.status(200).json({
      success: true,
      user,
      stats: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        cancelledBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update authenticated user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const { name, email, phone, currentPassword, newPassword, confirmNewPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        res.status(400);
        throw new Error('Name must be at least 2 characters long');
      }
      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (!phone.trim()) {
        res.status(400);
        throw new Error('Phone number cannot be empty');
      }
      user.phone = phone.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
          res.status(409);
          throw new Error('Email address is already in use by another account');
        }
        user.email = normalizedEmail;
      }
    }

    // Optional password update
    if (newPassword || currentPassword || confirmNewPassword) {
      if (!currentPassword || !newPassword || !confirmNewPassword) {
        res.status(400);
        throw new Error('Please fill in current password, new password, and confirm password');
      }

      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        res.status(401);
        throw new Error('Current password is incorrect');
      }

      if (newPassword.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters long');
      }

      if (newPassword !== confirmNewPassword) {
        res.status(400);
        throw new Error('New password and confirm password do not match');
      }

      user.password = newPassword;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get authenticated user's bookings
 * @route   GET /api/users/bookings
 * @access  Private
 */
const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('vehicleId', 'vehicleName vehicleType registrationNumber seatingCapacity pricePerKm image availabilityStatus')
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

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserBookings,
};
