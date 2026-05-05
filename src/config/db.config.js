const mongoose = require('mongoose');
const logger = require('../utils/logger');

async function connectDB(MONGO_URI) {
  try {
    await mongoose.connect(MONGO_URI);
    logger.info('✅ MongoDB connected');
  } catch (err) {
    logger.error({ message: 'MongoDB connection failed', error: err.message });
    throw err;
  }
}

module.exports = connectDB;
