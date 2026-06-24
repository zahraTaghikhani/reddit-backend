module.exports = (community) => {
  return {
    id: community._id.toString(),
    createdBy: community.createdBy.toString(),

    name: community.name,
    description: community.description,
    banner: community.banner,
    memberCount: community.memberCount,
    postCount: community.postCount,

    createdAt: community.createdAt,
    updatedAt: community.updatedAt,
  };
};
