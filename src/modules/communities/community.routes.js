const express = require('express');
const router = express.Router();

const communityController = require('./community.controller');

const communitySchemas = require('./community.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const validate = require('../../middlewares/validate.middleware');

router.post(
  '/',
  authenticate,
  validate(communitySchemas.createCommunitySchema),
  communityController.createCommunity,
);

router.get('/:handle', communityController.getCommunityByHandle);

router.get('/', communityController.getCommunitiesFeed);

module.exports = router;
