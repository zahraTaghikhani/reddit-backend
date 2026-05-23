const express = require('express');
const router = express.Router();

const userRoutes = require('../modules/users/user.routes');
const authRoutes = require('../modules/auth/auth.routes');
const postRoutes = require('../modules/posts/post.routes');

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/posts', postRoutes);

module.exports = router;
