module.exports = (post) => {
  return {
    id: post._id,
    title: post.title,
    body: post.body,
    slug: post.slug,

    score: post.score,
    upvoteCount: post.upvoteCount,
    downvoteCount: post.downvoteCount,
    commentCount: post.commentCount,

    createdAt: post.createdAt,
    editedAt: post.editedAt,
  };
};
