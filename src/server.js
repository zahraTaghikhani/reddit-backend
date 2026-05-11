require('dotenv').config();

const http = require('http');

const app = require('./app');

const connectDB = require('./config/db.config');
const logger = require('./utils/logger');

const server = http.createServer(app);

async function startServer() {
  if (!process.env.PORT) {
    throw new Error('PORT is not defined');
  }

  if (!process.env.MONGO_URI) {
    logger.warn('MONGO_URI not defined');
  }

  try {
    await connectDB(process.env.MONGO_URI);
  } catch (err) {
    logger.warn({
      message: 'MongoDB unavailable, starting server without DB',
      error: err.message,
    });
  }

  server.listen(process.env.PORT, () => {
    logger.info({
      message: '🚀 Server running',
      port: process.env.PORT,
      pid: process.pid,
    });
  });
}

startServer().catch((err) => {
  logger.fatal({
    message: 'Startup failed',
    error: err.message,
    stack: err.stack,
  });

  process.exit(1);
});
