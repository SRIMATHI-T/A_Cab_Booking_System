const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

/**
 * @desc    Get all vehicles with optional filtering & sorting
 * @route   GET /api/vehicles
 * @access  Public
 */
const getVehicles = async (req, res, next) => {
  try {
    const { vehicleType, availabilityStatus, search, minPrice, maxPrice, minSeats, sort } =
      req.query;

    const filter = {};

    if (vehicleType && vehicleType !== 'All') {
      filter.vehicleType = vehicleType;
    }

    if (availabilityStatus && availabilityStatus !== 'All') {
      filter.availabilityStatus = availabilityStatus;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { vehicleName: regex },
        { vehicleType: regex },
        { description: regex },
        { registrationNumber: regex },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerKm = {};
      if (minPrice !== '' && minPrice !== undefined) {
        filter.pricePerKm.$gte = Number(minPrice);
      }
      if (maxPrice !== '' && maxPrice !== undefined) {
        filter.pricePerKm.$lte = Number(maxPrice);
      }
    }

    if (minSeats !== '' && minSeats !== undefined) {
      filter.seatingCapacity = { $gte: Number(minSeats) };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { pricePerKm: 1 };
    if (sort === 'price_desc') sortOption = { pricePerKm: -1 };
    if (sort === 'seats_desc') sortOption = { seatingCapacity: -1 };
    if (sort === 'name_asc') sortOption = { vehicleName: 1 };

    const vehicles = await Vehicle.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single vehicle details by ID
 * @route   GET /api/vehicles/:id
 * @access  Public
 */
const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      res.status(404);
      throw new Error('Vehicle not found');
    }

    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new vehicle
 * @route   POST /api/vehicles
 * @access  Private/Admin
 */
const createVehicle = async (req, res, next) => {
  try {
    const {
      vehicleName,
      vehicleType,
      registrationNumber,
      seatingCapacity,
      pricePerKm,
      image,
      description,
      availabilityStatus,
    } = req.body;

    if (
      !vehicleName ||
      !vehicleType ||
      !registrationNumber ||
      seatingCapacity === undefined ||
      pricePerKm === undefined ||
      !image ||
      !description
    ) {
      res.status(400);
      throw new Error('Please fill in all required vehicle fields');
    }

    const normalizedReg = registrationNumber.trim().toUpperCase();
    const existingVehicle = await Vehicle.findOne({ registrationNumber: normalizedReg });

    if (existingVehicle) {
      res.status(409);
      throw new Error('A vehicle with this registration number already exists');
    }

    const vehicle = await Vehicle.create({
      vehicleName: vehicleName.trim(),
      vehicleType,
      registrationNumber: normalizedReg,
      seatingCapacity: Number(seatingCapacity),
      pricePerKm: Number(pricePerKm),
      image: image.trim(),
      description: description.trim(),
      availabilityStatus: availabilityStatus || 'Available',
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully',
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing vehicle
 * @route   PUT /api/vehicles/:id
 * @access  Private/Admin
 */
const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      res.status(404);
      throw new Error('Vehicle not found');
    }

    const allowedFields = [
      'vehicleName',
      'vehicleType',
      'registrationNumber',
      'seatingCapacity',
      'pricePerKm',
      'image',
      'description',
      'availabilityStatus',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'registrationNumber') {
          updates[field] = String(req.body[field]).trim().toUpperCase();
        } else if (field === 'seatingCapacity' || field === 'pricePerKm') {
          updates[field] = Number(req.body[field]);
        } else if (typeof req.body[field] === 'string') {
          updates[field] = req.body[field].trim();
        } else {
          updates[field] = req.body[field];
        }
      }
    }

    if (updates.registrationNumber && updates.registrationNumber !== vehicle.registrationNumber) {
      const duplicate = await Vehicle.findOne({
        registrationNumber: updates.registrationNumber,
        _id: { $ne: vehicle._id },
      });
      if (duplicate) {
        res.status(409);
        throw new Error('Another vehicle with this registration number already exists');
      }
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully',
      data: updatedVehicle,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a vehicle
 * @route   DELETE /api/vehicles/:id
 * @access  Private/Admin
 */
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      res.status(404);
      throw new Error('Vehicle not found');
    }

    const activeBookingCount = await Booking.countDocuments({
      vehicleId: vehicle._id,
      bookingStatus: { $in: ['Pending', 'Confirmed'] },
    });

    if (activeBookingCount > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete vehicle with ${activeBookingCount} active booking(s). Set status to Unavailable or complete/cancel bookings first.`
      );
    }

    await vehicle.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Vehicle deleted successfully',
      data: { _id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
