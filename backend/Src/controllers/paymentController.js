const Payment = require('../models/Payment');
const Application = require('../models/Application');
const mpesaService = require('../services/mpesaService');

/**
 * Get payment fee structure
 */
const getFeeStructure = (req, res) => {
    const fees = {
        application_fee: {
            amount: parseInt(process.env.APPLICATION_FEE) || 2000,
            description: 'Building plan submission fee',
            currency: 'KES'
        },
        approval_fee: {
            amount: parseInt(process.env.APPROVAL_FEE) || 5000,
            description: 'Building plan approval fee',
            currency: 'KES'
        },
        amendment_fee: {
            amount: parseInt(process.env.AMENDMENT_FEE) || 1000,
            description: 'Plan amendment fee',
            currency: 'KES'
        },
        inspection_fee: {
            amount: parseInt(process.env.INSPECTION_FEE) || 3000,
            description: 'Physical inspection fee',
            currency: 'KES'
        }
    };

    res.json({
        success: true,
        data: fees
    });
};

/**
 * Initiate M-Pesa payment
 */
const initiatePayment = async (req, res) => {
    try {
        const { applicationId, phoneNumber, paymentType } = req.body;

        // Validate input
        if (!applicationId || !phoneNumber) {
            return res.status(400).json({
                success: false,
                error: 'Application ID and phone number are required'
            });
        }

        // Get application
        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).json({
                success: false,
                error: 'Application not found'
            });
        }

        // Verify user owns the application
        if (application.applicant.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                error: 'Unauthorized to make payment for this application'
            });
        }

        // Determine payment amount based on type
        const feeMap = {
            application_fee: parseInt(process.env.APPLICATION_FEE) || 2000,
            approval_fee: parseInt(process.env.APPROVAL_FEE) || 5000,
            amendment_fee: parseInt(process.env.AMENDMENT_FEE) || 1000,
            inspection_fee: parseInt(process.env.INSPECTION_FEE) || 3000
        };

        const amount = feeMap[paymentType] || feeMap.application_fee;

        // Create payment record
        const payment = new Payment({
            application: applicationId,
            user: req.user._id,
            amount,
            phoneNumber,
            paymentType,
            description: `${paymentType.replace('_', ' ')} for application ${application.applicationNumber}`,
            status: 'pending'
        });

        // Initiate M-Pesa STK Push
        const mpesaResponse = await mpesaService.initiateSTKPush({
            phoneNumber,
            amount,
            accountReference: application.applicationNumber,
            transactionDesc: payment.description
        });

        if (!mpesaResponse.success) {
            return res.status(500).json({
                success: false,
                error: 'Failed to initiate M-Pesa payment',
                details: mpesaResponse.error
            });
        }

        // Update payment with M-Pesa details
        payment.merchantRequestId = mpesaResponse.data.MerchantRequestID;
        payment.checkoutRequestId = mpesaResponse.data.CheckoutRequestID;
        await payment.save();

        res.status(201).json({
            success: true,
            message: 'Payment initiated. Please check your phone for M-Pesa prompt',
            data: {
                paymentId: payment._id,
                checkoutRequestId: payment.checkoutRequestId,
                amount: payment.amount,
                phoneNumber: payment.phoneNumber
            }
        });
    } catch (error) {
        console.error('Payment initiation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to initiate payment',
            details: error.message
        });
    }
};

/**
 * M-Pesa callback handler
 */
const mpesaCallback = async (req, res) => {
    try {
        console.log('M-Pesa Callback received:', JSON.stringify(req.body, null, 2));

        // Parse callback data
        const callbackResult = mpesaService.parseCallback(req.body);

        if (!callbackResult.success) {
            console.error('Invalid callback data:', callbackResult.error);
            return res.status(400).json({ ResultCode: 1, ResultDesc: 'Invalid callback data' });
        }

        const { data } = callbackResult;

        // Find payment by checkout request ID
        const payment = await Payment.findOne({
            checkoutRequestId: data.checkoutRequestId
        }).populate('application');

        if (!payment) {
            console.error('Payment not found for checkoutRequestId:', data.checkoutRequestId);
            return res.status(404).json({ ResultCode: 1, ResultDesc: 'Payment not found' });
        }

        // Update payment status
        if (data.resultCode === 0) {
            // Payment successful
            await payment.markAsCompleted({
                transactionId: data.receiptNumber,
                receiptNumber: data.receiptNumber,
                resultCode: data.resultCode.toString(),
                resultDesc: data.resultDesc
            });

            // Update application payment status
            if (payment.application) {
                payment.application.paymentStatus = 'paid';
                payment.application.paymentDate = new Date();
                await payment.application.save();
            }

            console.log(`Payment completed: ${payment._id}`);
        } else {
            // Payment failed
            await payment.markAsFailed(data.resultDesc);
            console.log(`Payment failed: ${payment._id} - ${data.resultDesc}`);
        }

        // Acknowledge callback
        res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    } catch (error) {
        console.error('Callback processing error:', error);
        res.status(500).json({ ResultCode: 1, ResultDesc: 'Internal server error' });
    }
};

/**
 * Check payment status
 */
const checkPaymentStatus = async (req, res) => {
    try {
        const { paymentId } = req.params;

        const payment = await Payment.findById(paymentId).populate('application');

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: 'Payment not found'
            });
        }

        // Verify user owns the payment
        if (payment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                error: 'Unauthorized'
            });
        }

        // If still pending, query M-Pesa for status
        if (payment.status === 'pending' && payment.checkoutRequestId) {
            const statusResponse = await mpesaService.querySTKPushStatus(payment.checkoutRequestId);

            if (statusResponse.success && statusResponse.data.ResultCode) {
                if (statusResponse.data.ResultCode === '0') {
                    // Payment completed
                    await payment.markAsCompleted({
                        transactionId: statusResponse.data.MpesaReceiptNumber || 'Unknown',
                        receiptNumber: statusResponse.data.MpesaReceiptNumber || 'Unknown',
                        resultCode: statusResponse.data.ResultCode,
                        resultDesc: statusResponse.data.ResultDesc
                    });
                } else if (statusResponse.data.ResultCode !== '1032') {
                    // Not pending (1032), mark as failed
                    await payment.markAsFailed(statusResponse.data.ResultDesc);
                }
            }
        }

        res.json({
            success: true,
            data: {
                paymentId: payment._id,
                status: payment.status,
                amount: payment.amount,
                phoneNumber: payment.phoneNumber,
                mpesaReceiptNumber: payment.mpesaReceiptNumber,
                paidAt: payment.paidAt,
                resultDesc: payment.resultDesc
            }
        });
    } catch (error) {
        console.error('Status check error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to check payment status',
            details: error.message
        });
    }
};

/**
 * Get payment history for user
 */
const getPaymentHistory = async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user._id })
            .populate('application', 'applicationNumber projectName')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            data: payments
        });
    } catch (error) {
        console.error('Payment history error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch payment history',
            details: error.message
        });
    }
};

/**
 * Get payments for an application
 */
const getApplicationPayments = async (req, res) => {
    try {
        const { applicationId } = req.params;

        const payments = await Payment.find({ application: applicationId })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: payments
        });
    } catch (error) {
        console.error('Application payments error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch application payments',
            details: error.message
        });
    }
};

module.exports = {
    getFeeStructure,
    initiatePayment,
    mpesaCallback,
    checkPaymentStatus,
    getPaymentHistory,
    getApplicationPayments
};
