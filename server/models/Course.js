const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  youtubeId: { type: String, required: true },
  duration: { type: String, default: '10:00' },
  description: { type: String, default: '' },
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['BCA', 'Web Development', 'DSA', 'AI/ML'],
  },
  thumbnail: { type: String, default: '' },
  videos: [videoSchema],
  tags: [String],
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  instructor: { type: String, default: 'Expert Instructor' },
  totalDuration: { type: String, default: '2h 30m' },
  enrolledCount: { type: Number, default: 0 },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
