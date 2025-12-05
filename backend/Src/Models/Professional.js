const mongoose = require('mongoose');

const professionalSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    profession: {
        type: String,
        required: [true, 'Profession is required'],
        enum: ['architect', 'engineer', 'quantity_surveyor', 'land_surveyor', 'contractor']
    },
    registrationNumber: {
        type: String,
        required: [true, 'Registration number is required'],
        unique: true,
        trim: true
    },
    verificationBody: {
        type: String,
        required: [true, 'Verification body is required'],
        enum: ['EBK', 'BORAQS', 'NCA', 'ISK']
    },
    verified: {
        type: Boolean,
        default: false
    },
    verifiedAt: Date,
    licenseExpiry: {
        type: Date,
        required: [true, 'License expiry date is required']
    },
    qualifications: [{
        degree: String,
        institution: String,
        year: Number,
        field: String
    }],
    experience: {
        yearsOfExperience: {
            type: Number,
            required: [true, 'Years of experience is required'],
            min: [0, 'Experience cannot be negative']
        },
        specialization: [String],
        completedProjects: {
            type: Number,
            default: 0
        }
    },
    counties: [{
        type: String
    }],
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        }
    },
    reviews: [{
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        comment: String,
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    documents: [{
        type: {
            type: String,
            enum: ['license', 'certificate', 'cv', 'other']
        },
        url: String,
        filename: String,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    profileComplete: {
        type: Boolean,
        default: false
    },
    active: {
        type: Boolean,
        default: true
    },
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

// Virtual for license status
professionalSchema.virtual('licenseStatus').get(function () {
    if (!this.verified) return 'Not Verified';
    const now = new Date();
    const expiryDate = new Date(this.licenseExpiry);
    const daysToExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

    if (daysToExpiry < 0) return 'Expired';
    if (daysToExpiry < 30) return 'Expiring Soon';
    return 'Active';
});

// Method to calculate profile completion
professionalSchema.methods.calculateProfileCompletion = function () {
    let completion = 0;
    const fields = [
        this.profession,
        this.registrationNumber,
        this.verificationBody,
        this.licenseExpiry,
        this.experience.yearsOfExperience,
        this.qualifications.length > 0,
        this.documents.length > 0,
        this.verified
    ];

    fields.forEach(field => {
        if (field) completion++;
    });

    this.profileComplete = (completion / fields.length) >= 0.8;
    return (completion / fields.length) * 100;
};

// Indexes for better query performance
professionalSchema.index({ userId: 1 });
professionalSchema.index({ profession: 1, verified: 1 });
professionalSchema.index({ registrationNumber: 1 });
professionalSchema.index({ verificationBody: 1 });
professionalSchema.index({ 'rating.average': -1 });

module.exports = mongoose.model('Professional', professionalSchema);
