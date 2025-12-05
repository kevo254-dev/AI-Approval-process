const mongoose = require('mongoose');

const approvalSchema = new mongoose.Schema({
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    reviewerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: ['pending', 'approved', 'rejected', 'revision_required'],
        default: 'pending'
    },
    comments: {
        type: String,
        maxlength: [2000, 'Comments cannot exceed 2000 characters']
    },
    approvalNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    approvedAt: Date,
    rejectedAt: Date,
    revisionRequiredAt: Date,
    revisionNotes: String,
    certificate: {
        generated: {
            type: Boolean,
            default: false
        },
        url: String,
        generatedAt: Date
    },
    fees: {
        totalAmount: Number,
        paidAmount: Number,
        paymentStatus: {
            type: String,
            enum: ['pending', 'partial', 'paid'],
            default: 'pending'
        },
        paymentReference: String,
        paidAt: Date
    },
    checklist: [{
        item: String,
        checked: Boolean,
        checkedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        checkedAt: Date,
        notes: String
    }],
    timeline: [{
        action: String,
        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        notes: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for approval duration
approvalSchema.virtual('processingDuration').get(function () {
    if (!this.approvedAt && !this.rejectedAt) return null;
    const endDate = this.approvedAt || this.rejectedAt;
    const durationInDays = Math.ceil((endDate - this.createdAt) / (1000 * 60 * 60 * 24));
    return durationInDays;
});

// Method to generate approval number
approvalSchema.methods.generateApprovalNumber = function () {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.approvalNumber = `APR-${year}-${random}`;
    return this.approvalNumber;
};

// Pre-save hook to add timeline entries
approvalSchema.pre('save', function (next) {
    if (this.isModified('status')) {
        this.timeline.push({
            action: `Status changed to ${this.status}`,
            performedBy: this.reviewerId,
            timestamp: new Date()
        });
    }
    next();
});

// Indexes for better query performance
approvalSchema.index({ projectId: 1 });
approvalSchema.index({ reviewerId: 1 });
approvalSchema.index({ status: 1, createdAt: -1 });
approvalSchema.index({ approvalNumber: 1 });

module.exports = mongoose.model('Approval', approvalSchema);
