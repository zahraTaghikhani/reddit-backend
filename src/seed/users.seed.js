const User = require('../modules/users/user.model');
const bcryptUtil = require('../shared/security/bcrypt.util');
const logger = require('../utils/logger');

const users = require('./data/users');

async function seedUsers() {
  await User.deleteMany();

  const passwordHash = await bcryptUtil.hashData('Password123!');

  const usersToInsert = users.map((user) => ({
    ...user,
    passwordHash,
  }));

  const createdUsers = await User.create(usersToInsert);

  logger.info(`Seeded ${createdUsers.length} users`);

  return createdUsers;
}

module.exports = seedUsers;
