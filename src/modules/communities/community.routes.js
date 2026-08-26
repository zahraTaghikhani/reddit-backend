const express = require('express');
const router = express.Router();

const Community = require('./community.model');

const communityController = require('./community.controller');

const communitySchemas = require('./community.validation');
const {
  cursorPaginationSchema,
} = require('../../shared/validation/pagination.validation');

const authenticate = require('../../middlewares/authenticate.middleware');
const authorizeResourceAccess = require('../../middlewares/authorizeResourceAccess.middleware');
const validate = require('../../middlewares/validate.middleware');
const sanitizeBody = require('../../middlewares/sanitizeBody.middleware');

router.post(
  '/',
  authenticate,
  sanitizeBody,
  validate({ body: communitySchemas.createCommunitySchema }),
  communityController.createCommunity,
);

router.post('/:name/join', authenticate, communityController.joinCommunity);

router.delete('/:name/join', authenticate, communityController.leaveCommunity);

router.get(
  '/',
  validate({ query: communitySchemas.communityFeedSchema }),
  communityController.getCommunitiesFeed,
);

router.get('/:name', communityController.getCommunityByName);

router.get(
  '/:name/posts',
  validate({ query: cursorPaginationSchema }),
  communityController.getCommunityPosts,
);

router.get(
  '/:name/members',
  validate({ query: cursorPaginationSchema }),
  communityController.getCommunityMembers,
);

router.patch(
  '/:name',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'name', 'nameKey'),
  sanitizeBody,
  validate({ body: communitySchemas.updateCommunitySchema }),
  communityController.updateCommunity,
);

router.delete(
  '/:name',
  authenticate,
  authorizeResourceAccess(Community, 'createdBy', 'name', 'nameKey'),
  communityController.archiveCommunity,
);

module.exports = router;
