const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { getSchedule, updateSchedule } = require('../controllers/scheduleController');

router.use(authenticate, requireBusiness);

router.get('/', getSchedule);
router.put('/', updateSchedule);

module.exports = router;
