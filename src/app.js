const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');

const requestIdMiddleware = require('./middlewares/requestId.middleware');
const httpLogger = require('./middlewares/logger.middleware');

const apiRoutes = require('./routes/api.routes');

const notFoundHandler = require('./middlewares/notFound.middleware');
const globalErrorHandler = require('./middlewares/errorHandler.middleware');

const app = express();

app.use(requestIdMiddleware);
app.use(httpLogger);

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(cookieParser());

app.use(mongoSanitize());

app.get('/health', (req, res) => {
  res.status(200).json({ success: true });
});

app.use('/api/v1', apiRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
