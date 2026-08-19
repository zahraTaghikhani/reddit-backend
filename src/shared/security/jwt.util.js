const env = require('../../config/env.config');
const jwt = require('jsonwebtoken');

function generateAccessToken({ sub, role, sid }) {
  return jwt.sign(
    {
      sub,
      role,
      sid,
    },
    env.SECRET_ACCESS_KEY,
    {
      expiresIn: env.ACCESS_EXPIRY,
    },
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.SECRET_ACCESS_KEY);
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
};
