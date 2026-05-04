const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const requestIdMiddleware = require('./middlewares/requestId.middleware');
const httpLogger = require('./middlewares/logger.middleware');

const app = express();

app.use(requestIdMiddleware);
app.use(httpLogger);

app.use(helmet());
app.use(cors());

app.use(express.json());

app.get('/test', (req, res) => {
  res.json({ id: req.id });
});

module.exports = app;
