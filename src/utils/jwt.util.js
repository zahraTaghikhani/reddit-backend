const jwt = require('jsonwebtoken');

function generateAccessToken({ id, role, sessionId }) {
  return jwt.sign(
    {
      sub: id,
      role,
      sid: sessionId,
    },
    process.env.SECRET_ACCESS_KEY,
    {
      expiresIn: process.env.ACCESS_EXPIRY,
    },
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.SECRET_ACCESS_KEY);
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
};
