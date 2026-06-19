const User = require('../../modules/users/user.model');

// Active users only (default system behavior)

async function findActiveUserBy(field, value) {
  return User.findOne({
    [field]: value,
    status: 'active',
  });
}

// Includes deleted users (admin / audit / internal tools)

async function findAnyUserBy(field, value) {
  return User.findOne({
    [field]: value,
  });
}

module.exports = {
  findActiveUserBy,
  findAnyUserBy,
};
