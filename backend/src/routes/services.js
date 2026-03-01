const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { createService, getServices, updateService, deleteService } = require('../controllers/serviceController');

router.use(authenticate, requireBusiness);

router.get('/', getServices);
router.post('/', createService);
router.put('/:id', updateService);
router.delete('/:id', deleteService);

module.exports = router;
