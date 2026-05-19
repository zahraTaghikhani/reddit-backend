const jwt = require('jsonwebtoken');

function generateAccessToken({ sub, role, sid }) {
  return jwt.sign(
    {
      sub,
      role,
      sid,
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
