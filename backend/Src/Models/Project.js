const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Project title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Project description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    county: {
        type: String,
        required: [true, 'County is required'],
        enum: [
            'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi',
            'Kitui', 'Garissa', 'Kakamega', 'Nyeri', 'Meru', 'Kisii', 'Kiambu',
            'Machakos', 'Kajiado', 'Nyandarua', 'Nyamira', 'Muranga', 'Kirinyaga',
            'Embu', 'Tharaka-Nithi', 'Meru', 'Isiolo', 'Marsabit', 'Mandera',
            'Wajir', 'Garissa', 'Lamu', 'Tana River', 'Taita-Taveta', 'Kwale', 'Kilifi',
            'Samburu', 'Trans-Nzoia', 'Uasin-Gishu', 'Elgeyo-Marakwet', 'Nandi',
            'Baringo', 'Laikipia', 'West Pokot', 'Turkana', 'Bungoma', 'Busia',
            'Siaya', 'Kisumu', 'Homa Bay', 'Migori', 'Kericho', 'Bomet', 'Narok'
        ]
    },
    projectType: {
        type: String,
        required: [true, 'Project type is required'],
        enum: ['residential', 'commercial', 'industrial', 'institutional', 'mixed-use']
    },
    plotNumber: {
        type: String,
        required: [true, 'Plot number is required'],
        trim: true
    },
    estimatedCost: {
        type: Number,
        required: [true, 'Estimated cost is required'],
        min: [0, 'Cost cannot be negative']
    },
    plotSize: {
        type: Number,
        required: [true, 'Plot size is required'],
        min: [0, 'Plot size cannot be negative']
    },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'revision_required'],
        default: 'draft'
    },
    documents: [{
        name: String,
        type: {
            type: String,
            enum: ['architectural', 'structural', 'mep', 'site_plan', 'title_deed', 'other']
        },
        url: String,
        filename: String,
        size: Number,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    aiAnalysis: {
        analyzed: {
            type: Boolean,
            default: false
        },
        analyzedAt: Date,
        compliance: {
            overallScore: Number,
            farCompliant: Boolean,
            farValue: Number,
            siteCoverageCompliant: Boolean,
            siteCoverageValue: Number,
            setbacksCompliant: Boolean,
            fireEscapeCompliant: Boolean,
            accessibilityCompliant: Boolean
        },
        violations: [{
            category: String,
            severity: {
                type: String,
                enum: ['critical', 'major', 'minor']
            },
            description: String,
            recommendation: String
        }],
        detections: {
            walls: Number,
            doors: Number,
            windows: Number,
            stairs: Number,
            rooms: [{
                type: String,
                area: Number,
                compliant: Boolean
            }]
        }
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    reviewComments: String,
    approvalNumber: String,
    approvedAt: Date,
    rejectedAt: Date,
    submittedAt: Date,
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

// Virtual for document count
projectSchema.virtual('documentCount').get(function () {
    return this.documents.length;
});

// Virtual for compliance status
projectSchema.virtual('complianceStatus').get(function () {
    if (!this.aiAnalysis?.analyzed) return 'Not Analyzed';
    if (this.aiAnalysis.compliance.overallScore >= 80) return 'High Compliance';
    if (this.aiAnalysis.compliance.overallScore >= 60) return 'Moderate Compliance';
    return 'Low Compliance';
});

// Indexes for better query performance
projectSchema.index({ owner: 1, status: 1 });
projectSchema.index({ county: 1, status: 1 });
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ approvalNumber: 1 });

module.exports = mongoose.model('Project', projectSchema);
