const express = require('express');
const router = express.Router();
const { getNotes, getNote, createNote, updateNote, deleteNote } = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { apiLimiter } = require('../middleware/rateLimitMiddleware');
const { sanitizeBody } = require('../middleware/sanitizeMiddleware');

router
  .route('/')
  .get(protect, apiLimiter, getNotes)
  .post(protect, apiLimiter, sanitizeBody(['content']), createNote);

router
  .route('/:id')
  .get(protect, apiLimiter, getNote)
  .put(protect, apiLimiter, sanitizeBody(['content']), updateNote)
  .delete(protect, apiLimiter, deleteNote);

module.exports = router;
