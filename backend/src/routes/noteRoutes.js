const express = require('express');
const router = express.Router();
const { getNotes, getNote, createNote, updateNote, deleteNote } = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { apiLimiter } = require('../middleware/rateLimitMiddleware');
const { sanitizeBody } = require('../middleware/sanitizeMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { noteBodySchema, noteUpdateBodySchema, idParamSchema } = require('../validation/schemas');

router
  .route('/')
  .get(protect, apiLimiter, getNotes)
  .post(
    protect,
    apiLimiter,
    sanitizeBody(['content']),
    validate({ body: noteBodySchema }),
    createNote
  );

router
  .route('/:id')
  .get(protect, apiLimiter, validate({ params: idParamSchema }), getNote)
  .put(
    protect,
    apiLimiter,
    sanitizeBody(['content']),
    validate({ params: idParamSchema, body: noteUpdateBodySchema }),
    updateNote
  )
  .delete(protect, apiLimiter, validate({ params: idParamSchema }), deleteNote);

module.exports = router;

