const HTTP_STATUS = require('../constants/statusCodes');
const ERROR_CODES = require('./errorCodes');

const errorMap = {
  // User / Auth
  [ERROR_CODES.INVALID_CREDENTIALS]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Invalid credentials.',
  },

  [ERROR_CODES.USER_ALREADY_EXISTS]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'User already exists.',
  },

  [ERROR_CODES.PASSWORD_SAME_AS_CURRENT]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'New password must be different from the current password.',
  },

  [ERROR_CODES.INVALID_CURRENT_PASSWORD]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Current password is incorrect.',
  },

  [ERROR_CODES.USER_NOT_FOUND]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'User not found.',
  },

  [ERROR_CODES.SESSION_NOT_FOUND]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Your session is no longer valid. Please sign in again.',
  },

  [ERROR_CODES.SESSION_REUSE]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Your session is no longer valid. Please sign in again.',
  },

  [ERROR_CODES.SESSION_EXPIRED]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Your session has expired. Please sign in again.',
  },

  [ERROR_CODES.SESSION_REQUIRED]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'An active session is required.',
  },

  [ERROR_CODES.AUTH_REQUIRED]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Authentication is required.',
  },

  [ERROR_CODES.TOKEN_INVALID]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Your session is no longer valid. Please sign in again.',
  },

  [ERROR_CODES.TOKEN_EXPIRED]: {
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    message: 'Your session has expired. Please sign in again.',
  },

  [ERROR_CODES.USER_INACTIVE]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'User account is inactive.',
  },

  [ERROR_CODES.ACCOUNT_LOCKED]: {
    statusCode: HTTP_STATUS.FORBIDDEN,
    message: 'Your account is locked. Please try again later. ',
  },

  // Posts
  [ERROR_CODES.POST_NOT_FOUND]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'Post not found.',
  },

  [ERROR_CODES.POST_NOT_MODIFIABLE]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'Post cannot be modified.',
  },

  // Communities
  [ERROR_CODES.COMMUNITY_ALREADY_EXISTS]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'Community already exists.',
  },

  [ERROR_CODES.COMMUNITY_NOT_FOUND]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'Community not found.',
  },

  [ERROR_CODES.INVALID_FEED_TYPE]: {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    message: 'Invalid feed type.',
  },

  [ERROR_CODES.COMMUNITY_INACTIVE]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'Community is inactive.',
  },

  // Comments
  [ERROR_CODES.COMMENT_NOT_FOUND]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'Comment not found.',
  },

  [ERROR_CODES.COMMENT_NOT_MODIFIABLE]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'Comment cannot be modified.',
  },

  // Community Membership
  [ERROR_CODES.COMMUNITY_ALREADY_JOINED]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'You are already a member of this community.',
  },

  [ERROR_CODES.COMMUNITY_NOT_JOINED]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'You are not a member of this community.',
  },

  // Follow
  [ERROR_CODES.USER_ALREADY_FOLLOWED]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'You are already following this user.',
  },

  [ERROR_CODES.USER_NOT_FOLLOWED]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'You are not following this user.',
  },

  [ERROR_CODES.CANNOT_FOLLOW_YOURSELF]: {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    message: 'You cannot follow yourself.',
  },

  // Generic / Security
  [ERROR_CODES.FORBIDDEN]: {
    statusCode: HTTP_STATUS.FORBIDDEN,
    message: 'You do not have permission to perform this action.',
  },

  [ERROR_CODES.NOT_FOUND]: {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: 'Resource not found.',
  },

  [ERROR_CODES.VALIDATION_FAILED]: {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    message: 'Request validation failed.',
  },

  [ERROR_CODES.NO_CHANGES_DETECTED]: {
    statusCode: HTTP_STATUS.CONFLICT,
    message: 'No changes were detected.',
  },

  // Request parsing
  [ERROR_CODES.INVALID_RESOURCE_ID]: {
    statusCode: HTTP_STATUS.BAD_REQUEST,
    message: 'The provided ID is invalid.',
  },

  // System / fallback
  [ERROR_CODES.INTERNAL_SERVER_ERROR]: {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: 'An unexpected error occurred.',
  },
};

module.exports = Object.freeze(errorMap);
