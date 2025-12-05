const Job = require('../models/Job');
const ApprovalRequest = require('../models/ApprovalRequest');
const { analyzeByUrl, analyzeFile } = require('../utils/aiClient');
const logger = require('../utils/logger');
const axios = require('axios');

exports.postJob = async (req, res) => {
  try {
    const payload = { ...req.body, client: req.user._id };
    const job = await Job.create(payload);
    res.json(job);
  } catch (err) {
    logger.error('postJob error: ' + err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate('client', 'name email').sort({ createdAt: -1 }).limit(200);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.pickJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Not found' });
    if (job.status !== 'open') return res.status(400).json({ message: 'Job not open' });
    job.status = 'assigned'; job.assignedTo = req.user._id; await job.save();

    // call AI service to analyze drawings (placeholder flow)
    let aiResp = { score: 0, etaReductionPct: 0, details: {} };
    try {
      // Prefer analyze-by-url if job.files have an accessible URL, otherwise analyzeFile
      if (job.files && job.files.length) {
        // placeholder: you must implement file hosting and accessible URLs
        const url = job.files[0].path; // NOT a real public URL
        // attempt analyzeByUrl (may fail in dev)
        aiResp = await analyzeByUrl({ jobId: job._id.toString(), url });
      }
    } catch (e) {
      logger.warn('AI analyze failed: ' + e.message);
    }

    const approval = await ApprovalRequest.create({
      job: job._id, submittedBy: req.user._id,
      aiScore: aiResp.score || 0, etaReductionPct: aiResp.etaReductionPct || 0, aiReport: aiResp
    });

    res.json({ job, approval });
  } catch (err) {
    logger.error('pickJob error: ' + err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
