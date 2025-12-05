const User = require('../models/User');
const logger = require('../utils/logger');

exports.getMe = async (req, res) => {
  const u = req.user;
  res.json({ id: u._id, name: u.name, email: u.email, role: u.role, verified: u.verified, profession: u.profession });
};

exports.listAll = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json(users);
  } catch (err) {
    logger.error('list users: ' + err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
