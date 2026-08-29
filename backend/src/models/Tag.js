const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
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
      maxlength: 35,
    },
    color: {
      type: String,
      default: "#4F46E5",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure tag names are unique per user
tagSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Tag", tagSchema);
