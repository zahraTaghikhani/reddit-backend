require('dotenv').config();

const http = require('http');

const app = require('./app');
const connectDB = require('./config/db.config');
const logger = require('./utils/logger');

const server = http.createServer(app);

async function startServer() {
  const PORT = Number(process.env.PORT);

  if (!PORT) {
    throw new Error('PORT is not defined');
  }

  await connectDB();

  server.listen(PORT, () => {
    logger.info({
      message: '🚀 Server running',
      port: PORT,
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
