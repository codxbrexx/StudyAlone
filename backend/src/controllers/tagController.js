const Tag = require("../models/Tag");
const asyncHandler = require("express-async-handler");
const escapeRegex = require("../utils/escapeRegex");

// @desc    Get user custom tags
// @route   GET /api/tags
// @access  Public / Private (Optional Auth)
const getTags = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.json([]);
  }
  const tags = await Tag.find({ user: req.user._id }).sort({ createdAt: 1 });
  res.json(tags);
});

// @desc    Create new custom tag
// @route   POST /api/tags
// @access  Public / Private (Optional Auth)
const createTag = asyncHandler(async (req, res) => {
  const { name, color } = req.body;

  if (!name || !name.trim()) {
    res.status(400);
    throw new Error("Tag name is required");
  }

  const trimmedName = name.trim();

  if (!req.user) {
    // Guest or unauthenticated fallback
    return res.status(201).json({
      _id: "guest-" + Date.now(),
      name: trimmedName,
      color: color || "#4F46E5",
    });
  }

  // Check if tag already exists for this user (case-insensitive search)
  const existingTag = await Tag.findOne({
    user: req.user._id,
    name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, "i") },
  });

  if (existingTag) {
    return res.status(200).json(existingTag);
  }

  const tag = await Tag.create({
    user: req.user._id,
    name: trimmedName,
    color: color || "#4F46E5",
  });

  res.status(201).json(tag);
});

// @desc    Delete custom tag
// @route   DELETE /api/tags/:id
// @access  Public / Private (Optional Auth)
const deleteTag = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.json({ id: req.params.id, message: "Tag deleted" });
  }

  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  if (tag.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("User not authorized to delete this tag");
  }

  await tag.deleteOne();

  res.json({ id: req.params.id, message: "Tag deleted successfully" });
});

module.exports = {
  getTags,
  createTag,
  deleteTag,
};
