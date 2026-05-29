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

async function getPostBySlug(req, res) {
  const { slug } = req.params;

  const post = await postService.getPostBySlug(slug);

  return res.status(200).json({
    success: true,
    data: {
      post,
    },
    error: null,
  });
}

async function getNewFeed(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await postService.getNewFeed(page, limit);

  return res.status(200).json({
    success: true,
    data: {
      posts,
    },
    error: null,
  });
}

async function updatePost(req, res) {
  const post = await postService.updatePost(req.resource, req.body);

  return res.status(200).json({
    success: true,
    data: {
      post,
    },
    error: null,
  });
}

async function deletePost(req, res) {
  await postService.deletePost(req.resource);

  return res.status(200).json({
    success: true,
    data: {
      message: 'Post deleted successfully',
    },
    error: null,
  });
}

async function getPostsByAuthorId(req, res) {
  const authorId = req.params.id;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await postService.getPostsByAuthorId(authorId, page, limit);

  return res.status(200).json({
    success: true,
    data: {
      posts,
    },
    error: null,
  });
}

module.exports = {
  createPost: asyncHandler(createPost),
  getPostBySlug: asyncHandler(getPostBySlug),
  getNewFeed: asyncHandler(getNewFeed),
  updatePost: asyncHandler(updatePost),
  deletePost: asyncHandler(deletePost),
  getPostsByAuthorId: asyncHandler(getPostsByAuthorId),
};
