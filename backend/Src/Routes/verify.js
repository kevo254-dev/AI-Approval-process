const express = require('express');
const router = express.Router();
const verifyController = require('../controllers/verifyController');
const { authMiddleware } = require('../middleware/auth');

router.post('/license', authMiddleware, verifyController.verifyLicense);

module.exports = router;
