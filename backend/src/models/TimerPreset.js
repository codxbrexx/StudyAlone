const mongoose = require("mongoose");

const timerPresetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    pomodoro: {
      type: Number,
      required: true,
      min: 1,
      max: 240,
    },
    shortBreak: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
    },
    longBreak: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("TimerPreset", timerPresetSchema);
