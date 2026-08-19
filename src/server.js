const env = require('./config/env.config');

const http = require('http');

const app = require('./app');
const connectDB = require('./config/db.config');
const logger = require('./utils/logger');

const server = http.createServer(app);

async function startServer() {
  const PORT = env.PORT;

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
