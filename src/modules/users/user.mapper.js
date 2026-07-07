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

  const isInactive = user.status !== 'active';

  return {
    id: user._id,
    username: isInactive ? '[deleted]' : user.username,
    displayName: isInactive ? '[deleted]' : user.displayName,
    role: user.role,
    createdAt: user.createdAt,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

module.exports = {
  toSafeUser,
};
