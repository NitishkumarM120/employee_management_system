const express = require('express');
const router = express.Router();
const { predict, compare, train, getStatus } = require('../controllers/mlController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Prediction routes
router.post('/predict', predict);
router.post('/compare', compare);
router.post('/train', train);
router.get('/status', getStatus);

module.exports = router;
