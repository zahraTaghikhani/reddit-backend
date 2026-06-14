function toSafeUser(user) {
  return {
    id: user._id,
    username: user.deletedAt ? '[deleted]' : user.username,
    displayName: user.deletedAt ? '[deleted]' : user.displayName,
    role: user.role,
    createdAt: user.createdAt,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

module.exports = {
  toSafeUser,
};
