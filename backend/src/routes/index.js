const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/businesses', require('./businesses'));
router.use('/services', require('./services'));
router.use('/staff', require('./staff'));
router.use('/bookings', require('./bookings'));
router.use('/schedules', require('./schedules'));
router.use('/customers', require('./customers'));

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
