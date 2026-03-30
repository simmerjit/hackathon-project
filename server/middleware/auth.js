const isMock = process.env.MOCK_MODE === 'true';
const { requireAuth } = isMock ? { requireAuth: () => (req, res, next) => { req.auth = { userId: 'user_mock_scholar_2025' }; next(); } } : require('@clerk/clerk-sdk-node');
const User = require('../models/User');

const protect = [
  isMock ? ((req, res, next) => { req.auth = { userId: 'user_mock_scholar_2025' }; next(); }) : requireAuth(),
  async (req, res, next) => {
    try {
      const clerkUserId = req.auth.userId;
      
      // When the user is authenticated via Clerk, try to find them in our DB.
      // If they don't exist yet, we can create them on the fly if needed
      // but usually the /api/auth/me handles creation.
      let user = await User.findOne({ clerkId: clerkUserId });
      
      if (user) {
        req.user = user;
      } else {
        // Just pass the clerkId, the /me route will handle creation.
        req.clerkUserId = clerkUserId;
      }
      
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
];

module.exports = { protect };
