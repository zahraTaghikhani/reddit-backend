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

async function getPostsFeed(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const feed = req.query.feed || 'new';

  const posts = await postService.getPostsFeed({
    feedType: feed,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { posts });
}
async function updatePost(req, res) {
  const post = await postService.updatePost(req.resource, req.body);

  return sendSuccess(res, HTTP_STATUS.OK, { post });
}

async function deletePostByAuthor(req, res) {
  await postService.deletePostByAuthor(req.resource);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Post deleted successfully',
  });
}

async function removePostByCommunity(req, res) {
  await postService.removePostByCommunity({
    postId: req.params.id,
    actorId: req.user.sub,
  });

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Post removed successfully',
  });
}

async function upvotePost(req, res) {
  const result = await postService.votePost({
    voterId: req.user.sub,
    postId: req.params.id,
    direction: 1,
  });

  return sendSuccess(res, HTTP_STATUS.OK, result);
}

async function downvotePost(req, res) {
  const result = await postService.votePost({
    voterId: req.user.sub,
    postId: req.params.id,
    direction: -1,
  });

  return sendSuccess(res, HTTP_STATUS.OK, result);
}

module.exports = {
  createPost: asyncHandler(createPost),
  getPostById: asyncHandler(getPostById),
  getPostsFeed: asyncHandler(getPostsFeed),
  updatePost: asyncHandler(updatePost),
  deletePostByAuthor: asyncHandler(deletePostByAuthor),
  removePostByCommunity: asyncHandler(removePostByCommunity),
  upvotePost: asyncHandler(upvotePost),
  downvotePost: asyncHandler(downvotePost),
};
