const express = require('express');
const router = express.Router();

const Community = require('./community.model');

const communityController = require('./community.controller');

const communitySchemas = require('./community.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');
const validate = require('../../middlewares/validate.middleware');

router.post(
  '/',
  authenticate,
  validate(communitySchemas.createCommunitySchema),
  communityController.createCommunity,
);

router.get('/:handle', communityController.getCommunityByHandle);

router.get('/', communityController.getCommunitiesFeed);

router.patch(
  '/:handle',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'handle', 'nameKey'),
  validate(communitySchemas.updateCommunitySchema),
  communityController.updateCommunity,
);

router.delete(
  '/:handle',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'handle', 'nameKey'),
  communityController.deleteCommunity,
);

module.exports = router;
