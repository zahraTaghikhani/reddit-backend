const User = require('./user.model');

// Active users only
async function findActiveUserById(id) {
  return User.findOne({
    _id: id,
    status: 'active',
  });
}

async function findActiveUserByUsername(username) {
  return User.findOne({
    username,
    status: 'active',
  });
}

// Includes deleted users
async function findUserById(id) {
  return User.findById(id);
}

async function findUserByUsername(username) {
  return User.findOne({ username });
}

module.exports = {
  findActiveUserById,
  findActiveUserByUsername,
  findUserById,
  findUserByUsername,
};
