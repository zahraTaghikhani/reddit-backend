const asyncHandler = require('express-async-handler');

const communityService = require('./community.service');

const sendSuccess = require('../../utils/sendSuccess');
const HTTP_STATUS = require('../../constants/statusCodes');

async function createCommunity(req, res) {
  const createdBy = req.user.sub;
  const { name, description, banner } = req.body;

  const community = await communityService.createCommunity({
    createdBy,
    name,
    description,
    banner,
  });

  return sendSuccess(res, HTTP_STATUS.CREATED, { community });
}

async function getCommunityByName(req, res) {
  const community = await communityService.getCommunityByName(req.params.name);
  return sendSuccess(res, HTTP_STATUS.OK, { community });
}

async function getCommunityPosts(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const posts = await communityService.getCommunityPosts({
    communityName: req.params.name,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { posts });
}

async function getCommunitiesFeed(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const feedType = req.query.feed || 'new';

  const communities = await communityService.getCommunitiesFeed({
    feedType,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { communities });
}

async function updateCommunity(req, res) {
  const community = await communityService.updateCommunity(
    req.resource,
    req.body,
  );

  return sendSuccess(res, HTTP_STATUS.OK, { community });
}

async function archiveCommunity(req, res) {
  await communityService.archiveCommunity(req.resource);

  return sendSuccess(res, HTTP_STATUS.OK, {
    message: 'Community deleted successfully',
  });
}

async function getCommunityPage(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const { community, posts } = await communityService.getCommunityPage({
    communityName: req.params.name,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { community, posts });
}

async function joinCommunity(req, res) {
  const communityName = req.params.name;
  const userId = req.user.sub;

  const community = await communityService.joinCommunity({
    userId,
    communityName,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { community });
}

async function leaveCommunity(req, res) {
  const communityName = req.params.name;
  const userId = req.user.sub;

  const community = await communityService.leaveCommunity({
    userId,
    communityName,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { community });
}

async function getCommunityMembers(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const communityName = req.params.name;

  const members = await communityService.getCommunityMembers({
    communityName,
    page,
    limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { members });
}

module.exports = {
  createCommunity: asyncHandler(createCommunity),
  getCommunityPage: asyncHandler(getCommunityPage),
  getCommunityByName: asyncHandler(getCommunityByName),
  getCommunityPosts: asyncHandler(getCommunityPosts),
  getCommunitiesFeed: asyncHandler(getCommunitiesFeed),
  updateCommunity: asyncHandler(updateCommunity),
  archiveCommunity: asyncHandler(archiveCommunity),
  joinCommunity: asyncHandler(joinCommunity),
  leaveCommunity: asyncHandler(leaveCommunity),
  getCommunityMembers: asyncHandler(getCommunityMembers),
};
