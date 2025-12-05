const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Get fee structure (public)
router.get('/fees', paymentController.getFeeStructure);

// Protected routes (require authentication)
router.use(protect);

// Initiate payment
router.post('/initiate', paymentController.initiatePayment);

// Check payment status
router.get('/:paymentId/status', paymentController.checkPaymentStatus);

// Get payment history
router.get('/history', paymentController.getPaymentHistory);

// Get payments for an application
router.get('/application/:applicationId', paymentController.getApplicationPayments);

// M-Pesa callback (no auth required, but should be validated)
router.post('/mpesa/callback', paymentController.mpesaCallback);

module.exports = router;
