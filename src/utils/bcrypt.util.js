const bcrypt = require('bcryptjs');

async function hashData(data, saltRounds = 12) {
  const hashedData = await bcrypt.hash(data, saltRounds);
  return hashedData;
}

async function compareRawDataWithHashedVersion(plain, hashed) {
  const isMatch = await bcrypt.compare(plain, hashed);
  return isMatch;
}

module.exports = { hashData, compareRawDataWithHashedVersion };
