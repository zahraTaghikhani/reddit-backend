const Post = require('./post.model');
const User = require('../users/user.model');
const Community = require('../communities/community.model');
const Vote = require('../votes/vote.model');

const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const { findPostById, findActivePostById } = require('./post.query');
const { findActiveUserById } = require('../users/user.query');
const {
  findActiveCommunityById,
  findCommunityById,
} = require('../communities/community.query');

const { generatePostSlug } = require('../../utils/slug.util');
const toPostResponse = require('./post.mapper');

const cursorPaginate = require('../../utils/pagination/cursorPagination.util');
const cursorOrderings = require('../../constants/cursorOrderings');

async function createPost({ authorId, title, body, communityId }) {
  const author = await findActiveUserById(authorId);
  if (!author) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  const communityExists = await findActiveCommunityById(communityId);

  if (!communityExists) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }
  const slug = generatePostSlug(title);

  const post = await Post.create({
    authorId,
    communityId,
    title,
    body,
    slug,
  });

  await Community.findByIdAndUpdate(communityId, {
    $inc: { postCount: 1 },
    $set: { lastActivityAt: new Date() },
  });

  await User.findByIdAndUpdate(authorId, {
    $inc: { postCount: 1 },
  });

  (await post.populate('authorId', '_id username avatarUrl status')).populate(
    'communityId',
    '_id name banner',
  );

  return toPostResponse(post);
}

async function getPostById(id) {
  const post = await findPostById(id)
    .populate('authorId', '_id username avatarUrl status')
    .populate('communityId', '_id name banner')
    .lean();

  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND);
  }

  return toPostResponse(post);
}

// async function getPostsFeed({ feedType, page = 1, limit = 10 }) {
//   const skip = (page - 1) * limit;

//   let sortQuery;

//   switch (feedType) {
//     case 'new':
//       sortQuery = { createdAt: -1 };
//       break;

//     case 'old':
//       sortQuery = { createdAt: 1 };
//       break;

//     case 'active':
//       sortQuery = { lastActivityAt: -1 };
//       break;

//     default:
//       throw new AppError(ERROR_CODES.INVALID_FEED_TYPE);
//   }

//   const posts = await Post.find({
//     status: 'active',
//   })
//     .populate('authorId', '_id username avatarUrl status')
//     .populate('communityId', '_id name banner')
//     .sort(sortQuery)
//     .skip(skip)
//     .limit(limit)
//     .lean();

//   return posts.map(toPostResponse);
// }

async function getPostsFeed({ feedType, cursor, limit = 10 }) {
  let ordering;

  switch (feedType) {
    case 'new':
      ordering = cursorOrderings.createdAtDesc;
      break;

    case 'old':
      ordering = cursorOrderings.createdAtAsc;
      break;

    case 'active':
      ordering = cursorOrderings.lastActivityAtDesc;
      break;

    default:
      throw new AppError(ERROR_CODES.INVALID_FEED_TYPE);
  }

  const result = await cursorPaginate({
    model: Post,

    filter: {
      status: 'active',
    },

    cursor,
    limit,

    ordering,

    populate: [
      {
        path: 'authorId',
        select: '_id username avatarUrl status',
      },
      {
        path: 'communityId',
        select: '_id name banner',
      },
    ],
  });

  return {
    posts: result.items.map(toPostResponse),
    pagination: result.pagination,
  };
}

async function updatePost(post, { title, body }) {
  if (post.status !== 'active') {
    throw new AppError(ERROR_CODES.POST_NOT_MODIFIABLE);
  }

  let hasChanges = false;

  if (title !== undefined && title !== post.title) {
    post.title = title;
    post.slug = generatePostSlug(title);

    hasChanges = true;
  }

  if (body !== undefined && body !== post.body) {
    post.body = body;

    hasChanges = true;
  }

  if (hasChanges) {
    post.editedAt = new Date();
    post.lastActivityAt = new Date();

    await post.save();

    await Community.findByIdAndUpdate(post.communityId, {
      $set: { lastActivityAt: new Date() },
    });
  }

  (await post.populate('authorId', '_id username avatarUrl status')).populate(
    'communityId',
    '_id name banner',
  );

  return toPostResponse(post);
}

async function deletePostByAuthor(post) {
  if (post.status !== 'active') {
    throw new AppError(ERROR_CODES.POST_NOT_MODIFIABLE);
  }

  post.status = 'deleted';
  post.statusChangedAt = new Date();

  await post.save();

  await Community.findByIdAndUpdate(post.communityId, {
    $inc: { postCount: -1 },
    $set: { lastActivityAt: new Date() },
  });

  await User.findByIdAndUpdate(post.authorId, {
    $inc: { postCount: -1 },
  });
}

async function removePostByCommunity({ postId, actorId }) {
  const post = await findPostById(postId);

  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND);
  }

  // Can't remove an 'inactive' community
  if (post.status !== 'active') {
    throw new AppError(ERROR_CODES.POST_NOT_MODIFIABLE);
  }

  // Post can be also deleted from an archived community
  const community = await findCommunityById(post.communityId);

  if (!community) {
    throw new AppError(ERROR_CODES.COMMUNITY_NOT_FOUND);
  }

  const isCommunityOwner = community.createdBy.toString() === actorId;

  if (!isCommunityOwner) {
    throw new AppError(ERROR_CODES.FORBIDDEN, 'You do not own this community');
  }

  post.status = 'removed';
  post.statusChangedAt = new Date();

  await post.save();

  await Community.findByIdAndUpdate(post.communityId, {
    $inc: { postCount: -1 },
    $set: { lastActivityAt: new Date() },
  });

  await User.findByIdAndUpdate(post.authorId, {
    $inc: { postCount: -1 },
  });
}

async function votePost({ voterId, postId, direction }) {
  // Voter must be active
  const voter = await findActiveUserById(voterId);
  if (!voter) {
    throw new AppError(ERROR_CODES.USER_NOT_FOUND);
  }

  // Post must be active
  const post = await findActivePostById(postId);
  if (!post) {
    throw new AppError(ERROR_CODES.POST_NOT_FOUND);
  }

  // Check if the user has already voted on this post
  const existingVote = await Vote.findOne({
    voterId: voter._id,
    targetId: post._id,
    targetType: 'post',
  });

  let userVote;

  // ---------------------------------------------------------
  // Case 1: User has never voted → create a new vote
  // ---------------------------------------------------------
  if (!existingVote) {
    await Vote.create({
      value: direction,
      targetId: post._id,
      voterId: voter._id,
      targetType: 'post',
    });

    if (direction === 1) {
      post.upvoteCount++;
      post.score++;
    } else {
      post.downvoteCount++;
      post.score--;
    }

    userVote = direction;
  }

  // ---------------------------------------------------------
  // Case 2: User clicked the same vote again → remove vote
  // ---------------------------------------------------------
  else if (existingVote.value === direction) {
    await existingVote.deleteOne();

    if (direction === 1) {
      post.upvoteCount--;
      post.score--;
    } else {
      post.downvoteCount--;
      post.score++;
    }

    userVote = null;
  }

  // ---------------------------------------------------------
  // Case 3: User switched vote → update existing vote
  // ---------------------------------------------------------
  else {
    existingVote.value = direction;
    await existingVote.save();

    if (direction === 1) {
      post.downvoteCount--;
      post.upvoteCount++;
      post.score += 2;
    } else {
      post.upvoteCount--;
      post.downvoteCount++;
      post.score -= 2;
    }

    userVote = direction;
  }

  await post.save();

  return {
    score: post.score,
    upvoteCount: post.upvoteCount,
    downvoteCount: post.downvoteCount,
    userVote,
  };
}

module.exports = {
  createPost,
  getPostById,
  getPostsFeed,
  updatePost,
  deletePostByAuthor,
  removePostByCommunity,
  votePost,
};
