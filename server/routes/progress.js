const express = require('express');
const router = express.Router();
const { getAllProgress, getCourseProgress, updateProgress, getAnalytics } = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getAllProgress);
router.get('/analytics', protect, getAnalytics);
router.get('/:courseId', protect, getCourseProgress);
router.post('/update', protect, updateProgress);

module.exports = router;
