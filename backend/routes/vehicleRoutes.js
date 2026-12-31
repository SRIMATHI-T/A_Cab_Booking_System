const express = require('express');
const router = express.Router();
const {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} = require('../controllers/vehicleController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Public routes
router.get('/', getVehicles);
router.get('/:id', getVehicleById);

// Admin protected routes
router.post('/', protect, authorizeRoles('admin'), createVehicle);
router.put('/:id', protect, authorizeRoles('admin'), updateVehicle);
router.delete('/:id', protect, authorizeRoles('admin'), deleteVehicle);

module.exports = router;
