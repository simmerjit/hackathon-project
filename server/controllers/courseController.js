const Course = require('../models/Course');
const Progress = require('../models/Progress');

// @desc  Get all courses (with optional search/filter)
// @route GET /api/courses
const getCourses = async (req, res) => {
  try {
    const { category, search, difficulty } = req.query;
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }
    const courses = await Course.find(query).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get single course
// @route GET /api/courses/:id
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get recommended courses for logged-in user
// @route GET /api/courses/recommended
const getRecommended = async (req, res) => {
  try {
    const userId = req.user._id;
    const userInterests = req.user.interests || [];

    // Get completed course IDs
    const progresses = await Progress.find({ userId, isCompleted: true }).select('courseId');
    const completedIds = progresses.map(p => p.courseId.toString());

    // Get in-progress course categories
    const inProgress = await Progress.find({ userId, isCompleted: false }).populate('courseId', 'category');
    const inProgressCategories = inProgress.map(p => p.courseId?.category).filter(Boolean);

    // Priority categories: user interests → in-progress categories → all
    const priorityCategories = [...new Set([...userInterests, ...inProgressCategories])];

    let recommended = [];
    if (priorityCategories.length > 0) {
      recommended = await Course.find({
        category: { $in: priorityCategories },
        _id: { $nin: completedIds },
      }).limit(8);
    }

    if (recommended.length < 4) {
      const extra = await Course.find({ _id: { $nin: completedIds } }).sort({ enrolledCount: -1 }).limit(8);
      const ids = recommended.map(c => c._id.toString());
      extra.forEach(c => { if (!ids.includes(c._id.toString())) recommended.push(c); });
    }

    res.json(recommended.slice(0, 8));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCourses, getCourseById, getRecommended };
