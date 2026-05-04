const { randomUUID } = require('crypto');

function requestIdMiddleware(req, res, next) {
  req.id = randomUUID();
  next();
}

module.exports = requestIdMiddleware;
