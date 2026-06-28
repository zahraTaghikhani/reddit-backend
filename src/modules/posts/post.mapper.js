module.exports = (post) => {
  const author = post.authorId;
  const community = post.communityId;

  const isPopulatedAuthor = Boolean(author?.username);
  const isPopulatedCommunity = Boolean(community?.name);

  const isDeletedPost = post.status !== 'active';
  const isInactiveUser = isPopulatedAuthor && author.status !== 'active';

  return {
    id: post._id.toString(),

    slug: post.slug,
    title: post.title,
    body: post.body,

    score: post.score,
    upvoteCount: post.upvoteCount,
    downvoteCount: post.downvoteCount,
    topLevelCommentCount: post.topLevelCommentCount,
    commentCount: post.commentCount,

    createdAt: post.createdAt,
    editedAt: post.editedAt,

    author: !isPopulatedAuthor
      ? null
      : isInactiveUser
        ? {
            id: null,
            username: '[deleted]',
            avatarUrl: null,
          }
        : isDeletedPost
          ? {
              id: null,
              username: '[hidden]',
              avatarUrl: null,
            }
          : {
              id: author._id.toString(),
              username: author.username,
              avatarUrl: author.avatarUrl,
            },

    community: isPopulatedCommunity
      ? {
          id: community._id.toString(),
          name: community.name,
          banner: community.banner,
        }
      : null,
  };
};
