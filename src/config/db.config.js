const env = require('../config/env.config');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

function getMongoUri() {
  const environment = env.NODE_ENV;

  let uri;

  if (environment === 'test') {
    uri = env.MONGO_URI_TEST;
  } else if (environment === 'production') {
    uri = env.MONGO_URI_PROD;
  } else {
    uri = env.MONGO_URI_DEV;
  }

  if (!uri) {
    throw new Error(`Mongo URI not configured for environment: ${env}`);
  }

  return uri;
}

async function connectDB() {
  const uri = getMongoUri();

  if (env.NODE_ENV !== 'production') {
    mongoose.set('debug', (collectionName, method, query, doc) => {
      logger.debug({
        msg: 'Mongoose Operation',
        collection: collectionName,
        method,
        query,
        doc,
      });
    });
  }

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info({
      message: 'MongoDB connected',
      host: mongoose.connection.host,
      db: mongoose.connection.name,
    });
  } catch (error) {
    logger.fatal({
      message: 'MongoDB initial connection failed',
      error: error.message,
    });

    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    logger.error({
      message: 'MongoDB runtime error',
      error: err.message,
    });
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn({
      message: 'MongoDB disconnected',
    });
  });

  mongoose.connection.on('reconnected', () => {
    logger.info({
      message: 'MongoDB reconnected',
    });
  });

  process.on('SIGINT', async () => {
    await mongoose.connection.close();

    logger.info({
      message: 'MongoDB connection closed due to app termination',
    });

    process.exit(0);
  });
}

module.exports = connectDB;
