const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getUserBookings,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.get('/bookings', getUserBookings);

module.exports = router;
