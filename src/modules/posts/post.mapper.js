module.exports = (post) => {
  const author = post.authorId;

  const isPopulatedAuthor = author && typeof author === 'object';
  const isDeletedPost = post.status !== 'active';
  const isInactiveUser = isPopulatedAuthor && author.deactivatedAt;

  return {
    id: post._id.toString(),

    slug: post.slug,
    title: post.title,
    body: post.body,

    score: post.score,
    upvoteCount: post.upvoteCount,
    downvoteCount: post.downvoteCount,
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
  };
};
