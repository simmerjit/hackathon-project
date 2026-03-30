const express = require('express');
const router = express.Router();
const { getMe, updateInterests, toggleBookmark } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.get('/me', protect, getMe);
router.put('/interests', protect, updateInterests);
router.post('/bookmark/:courseId', protect, toggleBookmark);

module.exports = router;
