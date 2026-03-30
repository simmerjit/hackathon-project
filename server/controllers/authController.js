const { clerkClient } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');

// Update streak logic
const updateStreak = async (user) => {
  const now = new Date();
  const last = new Date(user.lastActiveDate);
  const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    user.streak += 1;
  } else if (diffDays > 1) {
    user.streak = 1;
  }
  user.lastActiveDate = now;
  await user.save();
};

// @desc  Get current user (and sync from Clerk if new)
// @route GET /api/auth/me
const getMe = async (req, res) => {
  try {
    let user = req.user;

    // If user not in DB but authenticated via Clerk, create them
    if (!user && req.clerkUserId) {
      let clerkUser;
      if (process.env.MOCK_MODE === 'true') {
        clerkUser = {
          firstName: 'Scholar',
          lastName: 'X',
          emailAddresses: [{ emailAddress: 'scholar@elite.edu' }],
          imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
        };
      } else {
        // Fetch user data from Clerk API
        clerkUser = await clerkClient.users.getUser(req.clerkUserId);
      }
      
      const email = clerkUser.emailAddresses[0]?.emailAddress || '';
      const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'Scholar';
      const avatar = clerkUser.imageUrl || '';

      user = await User.create({
        clerkId: req.clerkUserId,
        name,
        email,
        avatar,
        interests: []
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found in sync' });
    }

    // Update streak on every app load / getMe pull
    await updateStreak(user);

    // Populate bookmarks
    const populatedUser = await User.findById(user._id).populate('bookmarks');
    res.json(populatedUser);
  } catch (err) {
    console.error("getMe Error:", err);
    res.status(500).json({ message: err.message });
  }
};

// @desc  Update interests
// @route PUT /api/auth/interests
const updateInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { interests }, { new: true });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Toggle bookmark
// @route POST /api/auth/bookmark/:courseId
const toggleBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const courseId = req.params.courseId;
    const idx = user.bookmarks.indexOf(courseId);
    if (idx > -1) {
      user.bookmarks.splice(idx, 1);
    } else {
      user.bookmarks.push(courseId);
    }
    await user.save();
    res.json({ bookmarks: user.bookmarks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMe, updateInterests, toggleBookmark };
