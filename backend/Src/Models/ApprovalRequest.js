const mongoose = require('mongoose');

const ApprovalRequestSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  statuses: {
    county: { type: String, enum: ['pending', 'in_review', 'approved', 'rejected'], default: 'pending' },
    nca: { type: String, enum: ['pending', 'verified', 'not_verified'], default: 'pending' },
    nema: { type: String, enum: ['pending', 'verified', 'not_required', 'not_verified'], default: 'pending' },
    ebk: { type: String, enum: ['pending', 'verified', 'not_verified'], default: 'pending' },
    boraqs: { type: String, enum: ['pending', 'verified', 'not_verified'], default: 'pending' }
  },
  aiScore: { type: Number, default: 0 },
  etaReductionPct: { type: Number, default: 0 },
  aiReport: { type: Object, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('ApprovalRequest', ApprovalRequestSchema);
