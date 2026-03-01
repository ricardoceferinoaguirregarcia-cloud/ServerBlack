const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { getSlots, createBooking, getBookings, updateBookingStatus, getBookingById } = require('../controllers/bookingController');

// Public (for customer booking flow)
router.get('/slots', getSlots);
router.post('/', createBooking);
router.get('/:id', getBookingById);

// Protected (for business owners)
router.get('/', authenticate, requireBusiness, getBookings);
router.patch('/:id/status', authenticate, requireBusiness, updateBookingStatus);

module.exports = router;
