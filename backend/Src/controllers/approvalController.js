const ApprovalRequest = require('../models/ApprovalRequest');

exports.list = async (req, res) => {
  const q = req.user.role === 'professional' ? { submittedBy: req.user._id } : {};
  const list = await ApprovalRequest.find(q).populate('job').sort({ createdAt: -1 }).limit(200);
  res.json(list);
};

exports.get = async (req, res) => {
  const a = await ApprovalRequest.findById(req.params.id).populate('job');
  if (!a) return res.status(404).json({ message: 'Not found' });
  res.json(a);
};

exports.update = async (req, res) => {
  // admin-only updates allowed through route guard
  const a = await ApprovalRequest.findById(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  Object.assign(a, req.body);
  await a.save();
  res.json(a);
};
