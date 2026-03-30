const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  clerkId: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  interests: [{ type: String, enum: ['BCA', 'Web Development', 'DSA', 'AI/ML'] }],
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  streak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: Date.now },
  totalPoints: { type: Number, default: 0 },
  badges: [{
    id: String,
    name: String,
    description: String,
    icon: String,
    earnedAt: { type: Date, default: Date.now }
  }],
  avatar: { type: String, default: '' },
  purchasedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
