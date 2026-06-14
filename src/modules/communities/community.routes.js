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

router.post('/:name/join', authenticate, communityController.joinCommunity);

router.post('/:name/leave', authenticate, communityController.leaveCommunity);

router.get('/:name', communityController.getCommunityPage);

router.get('/', communityController.getCommunitiesFeed);

router.get('/:name/members', communityController.getCommunityMembers);

router.patch(
  '/:name',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'name', 'nameKey'),
  sanitizeBody,
  validate(communitySchemas.updateCommunitySchema),
  communityController.updateCommunity,
);

router.delete(
  '/:name',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'name', 'nameKey'),
  communityController.deleteCommunity,
);

router.post('/:name/leave', authenticate, communityController.leaveCommunity);

module.exports = router;
