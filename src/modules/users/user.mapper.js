function toSafeUser(user) {
  return {
    id: user._id,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

module.exports = {
  toSafeUser,
};
