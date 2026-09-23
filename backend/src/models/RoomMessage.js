const mongoose = require("mongoose");

const roomMessageSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FocusRoom",
      required: true,
      index: true,
    },
    channel: {
      type: String,
      enum: ["general", "resources", "pomodoro-logs"],
      default: "general",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    senderName: {
      type: String,
      default: "Anonymous",
      trim: true,
    },
    senderPicture: {
      type: String,
      default: "",
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    role: {
      type: String,
      enum: ["host", "moderator", "scholar", "member", "system"],
      default: "member",
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

// Compound index for fast channel-specific history querying
roomMessageSchema.index({ room: 1, channel: 1, createdAt: -1 });
roomMessageSchema.index({ room: 1, pinned: 1 });

const RoomMessage = mongoose.model("RoomMessage", roomMessageSchema);

module.exports = RoomMessage;
