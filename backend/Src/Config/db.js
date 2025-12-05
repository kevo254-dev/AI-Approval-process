/**
 * MongoDB connection helper.
 */
const mongoose = require('mongoose');
const logger = require('../utils/logger');

module.exports = async function connectDB(uri) {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    logger.info('MongoDB connected');
  } catch (err) {
    logger.error('MongoDB connection error: ' + err.message);
    process.exit(1);
  }
};
