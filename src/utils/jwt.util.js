const jwt = require('jsonwebtoken');

function generateAccessToken({ id, role }) {
  return jwt.sign(
    {
      sub: id,
      role,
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
