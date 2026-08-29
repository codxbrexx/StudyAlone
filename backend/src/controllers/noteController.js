const asyncHandler = require('express-async-handler');
const Note = require('../models/Note');

// @desc    Get all notes for the logged-in user
// @route   GET /api/notes
// @access  Private
const getNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ userId: req.user._id })
    .sort({ isPinned: -1, updatedAt: -1 })
    .select('title content folder isPinned color tags updatedAt createdAt');

  res.status(200).json(notes);
});

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
// @access  Private
const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  if (note.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  res.status(200).json(note);
});

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = asyncHandler(async (req, res) => {
  const note = await Note.create({
    userId: req.user._id,
    title: req.body.title || 'Untitled',
    content: req.body.content || '',
    folder: req.body.folder || 'General',
    tags: req.body.tags || [],
    color: req.body.color || 'default',
  });

  res.status(201).json(note);
});

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  if (note.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const updated = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.status(200).json(updated);
});

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  if (note.userId.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  await note.deleteOne();
  res.status(200).json({ id: req.params.id });
});

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote };
