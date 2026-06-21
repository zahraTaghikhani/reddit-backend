function toSafeUser(user, { masked = false } = {}) {
  if (masked) {
    return {
      id: null,
      username: '[hidden]',
      displayName: '[hidden]',
      role: null,
      createdAt: null,
      bio: null,
      avatarUrl: null,
    };
  }

  return {
    id: user._id,
    username: user.deactivatedAt ? '[deleted]' : user.username,
    displayName: user.deactivatedAt ? '[deleted]' : user.displayName,
    role: user.role,
    createdAt: user.createdAt,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

module.exports = {
  toSafeUser,
};
