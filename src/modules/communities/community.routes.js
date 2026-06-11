const express = require('express');
const router = express.Router();

const Community = require('./community.model');

const communityController = require('./community.controller');

const communitySchemas = require('./community.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');
const validate = require('../../middlewares/validate.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

router.post(
  '/',
  authenticate,
  sanitizeBody,
  validate(communitySchemas.createCommunitySchema),
  communityController.createCommunity,
);

router.get('/:handle', communityController.getCommunityPage);

router.get('/', communityController.getCommunitiesFeed);

router.patch(
  '/:handle',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'handle', 'nameKey'),
  sanitizeBody,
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
