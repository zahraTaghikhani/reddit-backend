const express = require('express');
const router = express.Router();

const userRoutes = require('../modules/users/user.routes');
const authRoutes = require('../modules/auth/auth.routes');

router.use('/users', userRoutes);
router.use('/auth', authRoutes);

module.exports = router;
