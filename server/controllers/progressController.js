const Progress = require('../models/Progress');
const Course = require('../models/Course');
const User = require('../models/User');

const BADGE_DEFINITIONS = [
  { id: 'first_video', name: 'First Step', description: 'Watched your first video!', icon: '🎬', condition: (stats) => stats.totalVideos >= 1 },
  { id: 'first_course', name: 'Course Starter', description: 'Completed your first course!', icon: '🎓', condition: (stats) => stats.completedCourses >= 1 },
  { id: 'three_courses', name: 'Dedicated Learner', description: 'Completed 3 courses!', icon: '📚', condition: (stats) => stats.completedCourses >= 3 },
  { id: 'dsa_master', name: 'DSA Master', description: 'Completed a DSA course!', icon: '🧠', condition: (stats) => stats.dsaCompleted >= 1 },
  { id: 'web_dev_pro', name: 'Web Dev Pro', description: 'Completed a Web Development course!', icon: '💻', condition: (stats) => stats.webDevCompleted >= 1 },
  { id: 'streak_7', name: 'Week Warrior', description: '7-day learning streak!', icon: '🔥', condition: (stats) => stats.streak >= 7 },
  { id: 'speed_learner', name: 'Speed Learner', description: 'Completed 5 videos in one day!', icon: '⚡', condition: (stats) => stats.totalVideos >= 5 },
  { id: 'ai_explorer', name: 'AI Explorer', description: 'Completed an AI/ML course!', icon: '🤖', condition: (stats) => stats.aiCompleted >= 1 },
];

const checkAndAwardBadges = async (userId) => {
  const user = await User.findById(userId);
  const allProgress = await Progress.find({ userId }).populate('courseId', 'category');

  const stats = {
    totalVideos: allProgress.reduce((sum, p) => sum + p.completedVideos.length, 0),
    completedCourses: allProgress.filter(p => p.isCompleted).length,
    dsaCompleted: allProgress.filter(p => p.isCompleted && p.courseId?.category === 'DSA').length,
    webDevCompleted: allProgress.filter(p => p.isCompleted && p.courseId?.category === 'Web Development').length,
    aiCompleted: allProgress.filter(p => p.isCompleted && p.courseId?.category === 'AI/ML').length,
    streak: user.streak,
  };

  const existingBadgeIds = user.badges.map(b => b.id);
  const newBadges = [];

  for (const badge of BADGE_DEFINITIONS) {
    if (!existingBadgeIds.includes(badge.id) && badge.condition(stats)) {
      newBadges.push({ id: badge.id, name: badge.name, description: badge.description, icon: badge.icon });
    }
  }

  if (newBadges.length > 0) {
    user.badges.push(...newBadges);
    user.totalPoints += newBadges.length * 100;
    await user.save();
  }

  return newBadges;
};

// @desc  Get all progress for user
// @route GET /api/progress
const getAllProgress = async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user._id }).populate('courseId');
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get progress for specific course
// @route GET /api/progress/:courseId
const getCourseProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({ userId: req.user._id, courseId: req.params.courseId });
    res.json(progress || { completedVideos: [], percentComplete: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Update progress (mark video as watched)
// @route POST /api/progress/update
const updateProgress = async (req, res) => {
  try {
    const { courseId, videoId, timeSpentMinutes } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    let progress = await Progress.findOne({ userId: req.user._id, courseId });
    if (!progress) {
      progress = new Progress({ userId: req.user._id, courseId, completedVideos: [] });
      // Increment enrolled count
      course.enrolledCount += 1;
      await course.save();
    }

    if (videoId && !progress.completedVideos.includes(videoId)) {
      progress.completedVideos.push(videoId);
      // Award points
      await User.findByIdAndUpdate(req.user._id, { $inc: { totalPoints: 10 } });
    }

    progress.lastWatchedVideoId = videoId || progress.lastWatchedVideoId;
    progress.timeSpentMinutes += timeSpentMinutes || 0;
    progress.percentComplete = course.videos.length > 0
      ? Math.round((progress.completedVideos.length / course.videos.length) * 100)
      : 0;

    if (progress.percentComplete === 100 && !progress.isCompleted) {
      progress.isCompleted = true;
      progress.completedAt = new Date();
      await User.findByIdAndUpdate(req.user._id, { $inc: { totalPoints: 50 } });
    }

    await progress.save();
    const newBadges = await checkAndAwardBadges(req.user._id);
    res.json({ progress, newBadges });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get analytics summary
// @route GET /api/progress/analytics
const getAnalytics = async (req, res) => {
  try {
    const allProgress = await Progress.find({ userId: req.user._id }).populate('courseId', 'title category');
    const user = await User.findById(req.user._id);

    const analytics = {
      totalCoursesEnrolled: allProgress.length,
      completedCourses: allProgress.filter(p => p.isCompleted).length,
      totalTimeSpentMinutes: allProgress.reduce((sum, p) => sum + p.timeSpentMinutes, 0),
      totalVideosWatched: allProgress.reduce((sum, p) => sum + p.completedVideos.length, 0),
      streak: user.streak,
      totalPoints: user.totalPoints,
      badges: user.badges,
      categoryBreakdown: {
        BCA: allProgress.filter(p => p.courseId?.category === 'BCA').length,
        'Web Development': allProgress.filter(p => p.courseId?.category === 'Web Development').length,
        DSA: allProgress.filter(p => p.courseId?.category === 'DSA').length,
        'AI/ML': allProgress.filter(p => p.courseId?.category === 'AI/ML').length,
      },
      recentActivity: allProgress.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5),
    };

    res.json(analytics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllProgress, getCourseProgress, updateProgress, getAnalytics };
