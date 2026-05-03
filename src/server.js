require('dotenv').config();

const http = require('http');
const app = require('./app');

const server = http.createServer(app);

async function startServer() {
  try {
    server.listen(process.env.PORT, () => {
      console.log(`🚀Server running on port ${process.env.PORT} `);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

startServer();
