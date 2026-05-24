module.exports = (post) => {
  return {
    id: post._id,
    authorId: post.authorId,

    slug: post.slug,
    title: post.title,
    body: post.body,

    score: post.score,
    upvoteCount: post.upvoteCount,
    downvoteCount: post.downvoteCount,
    commentCount: post.commentCount,

    createdAt: post.createdAt,
    editedAt: post.editedAt,
  };
};
