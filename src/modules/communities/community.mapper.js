module.exports = (community) => {
  return {
    id: community._id.toString(),

    createdBy: community.createdBy.toString(),

    name: community.name,
    nameKey: community.nameKey,

    description: community.description,
    banner: community.banner,

    createdAt: community.createdAt,
    updatedAt: community.updatedAt,
  };
};
