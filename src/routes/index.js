const express = require('express');
const router = express.Router();

const userRoutes = require('../modules/users/user.routes');
const authRoutes = require('../modules/auth/auth.routes');
const postRoutes = require('../modules/posts/post.routes');
const coummunityRoutes = require('../modules/communities/community.routes');
const commentRoutes = require('../modules/comments/comment.routes');

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/r', coummunityRoutes);
router.use('/comments', commentRoutes);

module.exports = router;
