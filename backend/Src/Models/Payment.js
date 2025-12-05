const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    // Application reference
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },

    // User who made payment
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // Payment details
    amount: {
        type: Number,
        required: true,
        min: 0
    },

    currency: {
        type: String,
        default: 'KES'
    },

    // M-Pesa specific fields
    mpesaTransactionId: {
        type: String,
        unique: true,
        sparse: true
    },

    mpesaReceiptNumber: {
        type: String,
        unique: true,
        sparse: true
    },

    phoneNumber: {
        type: String,
        required: true
    },

    // Payment status
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
        default: 'pending'
    },

    // Transaction tracking
    merchantRequestId: {
        type: String
    },

    checkoutRequestId: {
        type: String
    },

    resultCode: {
        type: String
    },

    resultDesc: {
        type: String
    },

    // Payment metadata
    paymentType: {
        type: String,
        enum: ['application_fee', 'approval_fee', 'amendment_fee', 'inspection_fee'],
        default: 'application_fee'
    },

    description: {
        type: String
    },

    // Refund information
    refundAmount: {
        type: Number,
        default: 0
    },

    refundReason: {
        type: String
    },

    refundedAt: {
        type: Date
    },

    // Timestamps
    paidAt: {
        type: Date
    },

    failedAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Indexes for faster queries
paymentSchema.index({ application: 1 });
paymentSchema.index({ user: 1 });
paymentSchema.index({ mpesaTransactionId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

// Virtual for checking if payment is successful
paymentSchema.virtual('isSuccessful').get(function () {
    return this.status === 'completed';
});

// Method to mark payment as completed
paymentSchema.methods.markAsCompleted = function (mpesaData) {
    this.status = 'completed';
    this.mpesaTransactionId = mpesaData.transactionId;
    this.mpesaReceiptNumber = mpesaData.receiptNumber;
    this.resultCode = mpesaData.resultCode;
    this.resultDesc = mpesaData.resultDesc;
    this.paidAt = new Date();
    return this.save();
};

// Method to mark payment as failed
paymentSchema.methods.markAsFailed = function (reason) {
    this.status = 'failed';
    this.resultDesc = reason;
    this.failedAt = new Date();
    return this.save();
};

// Method to process refund
paymentSchema.methods.processRefund = function (amount, reason) {
    this.status = 'refunded';
    this.refundAmount = amount;
    this.refundReason = reason;
    this.refundedAt = new Date();
    return this.save();
};

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
