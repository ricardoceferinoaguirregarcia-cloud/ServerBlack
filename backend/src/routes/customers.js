const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { getCustomers, getCustomerById } = require('../controllers/customerController');

router.use(authenticate, requireBusiness);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);

module.exports = router;
