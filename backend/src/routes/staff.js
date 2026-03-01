const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { createStaff, getStaff, updateStaff, updateStaffSchedule, deleteStaff } = require('../controllers/staffController');

router.use(authenticate, requireBusiness);

router.get('/', getStaff);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.put('/:id/schedule', updateStaffSchedule);
router.delete('/:id', deleteStaff);

module.exports = router;
