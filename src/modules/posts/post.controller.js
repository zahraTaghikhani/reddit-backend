const asyncHandler = require('express-async-handler');

const postService = require('./post.service');

async function createPost(req, res) {
  const authorId = req.user.sub;
  const { title, body, communityId } = req.body;

  const post = await postService.createPost({
    authorId,
    title,
    body,
    communityId,
  });

  return res.status(201).json({
    success: true,
    data: {
      post,
    },
    error: null,
  });
}

module.exports = {
  createPost: asyncHandler(createPost),
};
