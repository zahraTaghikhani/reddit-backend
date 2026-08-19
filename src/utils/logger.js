const env = require('../config/env.config');
const pino = require('pino');

const isProd = env.NODE_ENV === 'production';

const transport = !isProd
  ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss',
        ignore: 'pid,hostname,req,res',
      },
    }
  : undefined;

const logger = pino({
  level: env.LOG_LEVEL || 'info',
  base: isProd ? { pid: process.pid, hostname: undefined } : undefined,
  transport,
});

module.exports = logger;
