const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  filename: String,
  path: String,
  uploadedAt: Date
}, { _id: false });

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requiredProfession: String,
  location: {
    address: String,
    plotNumber: String,
    ward: String,
    county: String
  },
  budget: Number,
  files: { type: [FileSchema], default: [] },
  status: { type: String, enum: ['open', 'assigned', 'in_review', 'approved', 'completed', 'cancelled'], default: 'open' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

JobSchema.index({ 'location.ward': 1, status: 1 });
module.exports = mongoose.model('Job', JobSchema);
