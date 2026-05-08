const crypto = require('crypto');

function generateRefreshToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function compareToken(token, hashedToken) {
  const tokenHash = hashToken(token);
  return crypto.timingSafeEqual(
    Buffer.from(tokenHash),
    Buffer.from(hashedToken),
  );
}

module.exports = {
  generateRefreshToken,
  hashToken,
  compareToken,
};
