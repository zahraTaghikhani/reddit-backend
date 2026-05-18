function toSafeUser(user) {
  return {
    id: user._id,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
  };
}

module.exports = {
  toSafeUser,
};
