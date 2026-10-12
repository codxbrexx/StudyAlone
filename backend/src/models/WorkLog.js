const mongoose = require("mongoose");

const workLogSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    duration: {
      type: Number,
    },
    breakTime: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

workLogSchema.index({ user: 1, startTime: -1 });

const WorkLog = mongoose.model("WorkLog", workLogSchema);

module.exports = WorkLog;
