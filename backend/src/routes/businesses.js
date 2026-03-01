const express = require('express');
const router = express.Router();
const { authenticate, requireBusiness } = require('../middleware/auth');
const { createBusiness, getMyBusiness, updateBusiness, getBusinessBySlug, getBusinessStats } = require('../controllers/businessController');

// Public
router.get('/public/:slug', getBusinessBySlug);

// Protected
router.post('/', authenticate, createBusiness);
router.get('/me', authenticate, getMyBusiness);
router.put('/me', authenticate, updateBusiness);
router.get('/me/stats', authenticate, requireBusiness, getBusinessStats);

module.exports = router;
