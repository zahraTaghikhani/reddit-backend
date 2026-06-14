module.exports = (community) => {
  return {
    id: community._id.toString(),
    createdBy: community.createdBy.toString(),

    name: community.name,
    description: community.description,
    banner: community.banner,
    memberCount: community.memberCount,

    createdAt: community.createdAt,
    updatedAt: community.updatedAt,
  };
};
