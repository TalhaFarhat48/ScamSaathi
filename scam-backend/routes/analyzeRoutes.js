const express = require('express');
const router = express.Router();
const analyzeController = require('../controllers/analyzeController');

// POST /analyze
router.post('/analyze', analyzeController.analyzeMessage);

module.exports = router;
