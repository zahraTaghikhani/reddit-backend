module.exports = (comment) => {
  const author = comment.authorId;

  const isPopulatedAuthor = Boolean(author?.username);

  const isDeletedComment = comment.status !== 'active';
  const isInactiveUser = isPopulatedAuthor && author.status !== 'active';

  return {
    id: comment._id.toString(),

    body: isDeletedComment ? '[deleted]' : comment.body,
    replyCount: comment.replyCount,

    createdAt: comment.createdAt,
    editedAt: comment.editedAt,

    parentId: comment.parentId ? comment.parentId.toString() : null,

    postId: comment.postId.toString(),

    author: !isPopulatedAuthor
      ? null
      : isInactiveUser
        ? {
            id: null,
            username: '[deleted]',
            avatarUrl: null,
          }
        : isDeletedComment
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
