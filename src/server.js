require('dotenv').config();

const http = require('http');

const app = require('./app');

const connectDB = require('./config/db.config');
const logger = require('./utils/logger');

const server = http.createServer(app);

async function startServer() {
  try {
    try {
      await connectDB(process.env.MONGO_URI);
    } catch (err) {
      logger.warn({
        message: 'MongoDB unavailable, starting server without DB',
        error: err.message,
      });
    }

    server.listen(process.env.PORT, () => {
      logger.info(`🚀 Server running on port ${process.env.PORT}`);
    });
  } catch (err) {
    logger.error({
      message: 'Startup failed',
      error: err.message,
      stack: err.stack,
    });

    process.exit(1);
  }
}

startServer();
