const TimerPreset = require("../models/TimerPreset");
const asyncHandler = require("express-async-handler");

// @desc    Get user timer presets
// @route   GET /api/presets
// @access  Private
const getPresets = asyncHandler(async (req, res) => {
  const presets = await TimerPreset.find({ user: req.user._id }).sort({
    createdAt: 1,
  });
  res.json(presets);
});

// @desc    Create new timer preset
// @route   POST /api/presets
// @access  Private
const createPreset = asyncHandler(async (req, res) => {
  const { name, pomodoro, shortBreak, longBreak } = req.body;

  if (!name || !pomodoro || !shortBreak || !longBreak) {
    res.status(400);
    throw new Error("Please provide all required fields");
  }

  const preset = await TimerPreset.create({
    user: req.user._id,
    name,
    pomodoro,
    shortBreak,
    longBreak,
  });

  res.status(201).json(preset);
});

// @desc    Delete timer preset
// @route   DELETE /api/presets/:id
// @access  Private
const deletePreset = asyncHandler(async (req, res) => {
  const preset = await TimerPreset.findById(req.params.id);

  if (!preset) {
    res.status(404);
    throw new Error("Preset not found");
  }

  // Check for user ownership
  if (preset.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("User not authorized to delete this preset");
  }

  await preset.deleteOne();

  res.json({ id: req.params.id, message: "Preset deleted successfully" });
});

module.exports = {
  getPresets,
  createPreset,
  deletePreset,
};
