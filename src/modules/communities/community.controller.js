const asyncHandler = require('express-async-handler');

const communityService = require('./community.service');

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

module.exports = {
  createCommunity: asyncHandler(createCommunity),
};
