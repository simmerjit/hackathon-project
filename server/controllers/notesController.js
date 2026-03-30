const Note = require('../models/Note');

// @desc  Get notes for a course
// @route GET /api/notes/:courseId
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user._id, courseId: req.params.courseId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Create a note
// @route POST /api/notes
const createNote = async (req, res) => {
  try {
    const { courseId, videoId, content } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });
    const note = await Note.create({ userId: req.user._id, courseId, videoId, content });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Delete a note
// @route DELETE /api/notes/:id
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await note.deleteOne();
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getNotes, createNote, deleteNote };
