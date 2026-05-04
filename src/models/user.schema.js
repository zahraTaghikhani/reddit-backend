const mongoose = require('mongoose');
const { string } = require('zod/v4');

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
});

const User = mongoose.model('User', UserSchema);

module.exports = User;
