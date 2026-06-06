const asyncHandler = require('express-async-handler');

const communityService = require('./community.service');
const postService = require('../posts/post.service');

async function createCommunity(req, res) {
  const createdBy = req.user.sub;
  const { name, description, banner } = req.body;

  const community = await communityService.createCommunity({
    createdBy,
    name,
    description,
    banner,
  });

  return res.status(201).json({
    success: true,
    data: {
      community,
    },
    error: null,
  });
}

async function getCommunitiesFeed(req, res) {
  const feedType = req.query.feed || 'new';

  const communities = await communityService.getCommunitiesFeed({
    feedType,
  });

  return res.status(200).json({
    success: true,
    data: {
      communities,
    },
    error: null,
  });
}

async function updateCommunity(req, res) {
  const community = await communityService.updateCommunity(
    req.resource,
    req.body,
  );

  return res.status(200).json({
    success: true,
    data: {
      community,
    },
    error: null,
  });
}

async function deleteCommunity(req, res) {
  await communityService.deleteCommunity(req.resource);

  return res.status(200).json({
    success: true,
    data: {
      message: 'Community deleted successfully',
    },
    error: null,
  });
}

async function getCommunityPage(req, res) {
  const handle = req.params.handle;

  const community = await communityService.getCommunityByHandle(handle);
  const posts = await postService.getPostsByCommunityId(community.id);

  return res.status(200).json({
    success: true,
    data: {
      community,
      posts,
    },
    error: null,
  });
}

module.exports = {
  createCommunity: asyncHandler(createCommunity),
  getCommunityPage: asyncHandler(getCommunityPage),
  getCommunitiesFeed: asyncHandler(getCommunitiesFeed),
  updateCommunity: asyncHandler(updateCommunity),
  deleteCommunity: asyncHandler(deleteCommunity),
};
