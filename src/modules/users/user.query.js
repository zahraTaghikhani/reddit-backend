const User = require('./user.model');

// Active users only
function findActiveUserById(id) {
  return User.findOne({
    _id: id,
    status: 'active',
  });
}

function findActiveUserByUsername(username) {
  return User.findOne({
    username,
    status: 'active',
  });
}

// Includes deleted users
function findUserById(id) {
  return User.findById(id);
}

function findUserByUsername(username) {
  return User.findOne({ username });
}

module.exports = {
  findActiveUserById,
  findActiveUserByUsername,
  findUserById,
  findUserByUsername,
};
