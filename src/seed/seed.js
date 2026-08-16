require('dotenv').config();

const connectDB = require('../config/db.config');
const runSeed = require('./index');

const logger = require('../utils/logger');

async function seed() {
  try {
    await connectDB();

    await runSeed();

    logger.info('Seed completed');
  } catch (err) {
    logger.error(err);

    process.exit(1);
  }
}

seed();
