const express = require('express');
const router = express.Router();
const { getNotes, createNote, deleteNote } = require('../controllers/notesController');
const { protect } = require('../middleware/auth');

router.get('/:courseId', protect, getNotes);
router.post('/', protect, createNote);
router.delete('/:id', protect, deleteNote);

module.exports = router;
