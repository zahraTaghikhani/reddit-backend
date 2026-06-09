const asyncHandler = require('express-async-handler');

const postService = require('./post.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

async function createPost(req, res) {
  const authorId = req.user.sub;
  const { title, body, communityId } = req.body;

  const post = await postService.createPost({
    authorId,
    title,
    body,
    communityId,
  });

  return sendSuccess(res, HTTP_STATUS.CREATED, { post });
}

async function getPostById(req, res) {
  const id = req.params.id;

  const post = await postService.getPostById(id);

  return sendSuccess(res, HTTP_STATUS.OK, { post });
}

async function getNewFeed(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await postService.getNewFeed(page, limit);

  return sendSuccess(res, HTTP_STATUS.OK, { posts });
}

async function updatePost(req, res) {
  const post = await postService.updatePost(req.resource, req.body);

  return sendSuccess(res, HTTP_STATUS.OK, { post });
}

async function deletePost(req, res) {
  await postService.deletePost(req.resource);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Post deleted successfully',
  });
}

async function getPostsByAuthorId(req, res) {
  const authorId = req.params.id;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await postService.getPostsByAuthorId(authorId, page, limit);

  return sendSuccess(res, HTTP_STATUS.OK, { posts });
}

module.exports = {
  createPost: asyncHandler(createPost),
  getPostById: asyncHandler(getPostById),
  getNewFeed: asyncHandler(getNewFeed),
  updatePost: asyncHandler(updatePost),
  deletePost: asyncHandler(deletePost),
  getPostsByAuthorId: asyncHandler(getPostsByAuthorId),
};
