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
  const { posts, pagination } = await communityService.getCommunityPosts({
    communityName: req.params.name,
    cursor: req.query.cursor,
    limit: req.query.limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { posts, pagination });
}

async function getCommunitiesFeed(req, res) {
  console.log(req.originalUrl);
  console.log(req.query);

  const { communities, pagination } = await communityService.getCommunitiesFeed(
    {
      feedType: req.query.feed,
      cursor: req.query.cursor,
      limit: req.query.limit,
    },
  );

  return sendSuccess(res, HTTP_STATUS.OK, { communities, pagination });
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
  const { members, pagination } = await communityService.getCommunityMembers({
    communityName: req.params.name,
    cursor: req.query.cursor,
    limit: req.query.limit,
  });

  return sendSuccess(res, HTTP_STATUS.OK, { members, pagination });
}

module.exports = {
  createCommunity: asyncHandler(createCommunity),
  getCommunityByName: asyncHandler(getCommunityByName),
  getCommunityPosts: asyncHandler(getCommunityPosts),
  getCommunitiesFeed: asyncHandler(getCommunitiesFeed),
  updateCommunity: asyncHandler(updateCommunity),
  archiveCommunity: asyncHandler(archiveCommunity),
  joinCommunity: asyncHandler(joinCommunity),
  leaveCommunity: asyncHandler(leaveCommunity),
  getCommunityMembers: asyncHandler(getCommunityMembers),
};
