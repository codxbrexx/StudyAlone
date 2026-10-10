const mongoose = require("mongoose");

const sessionSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
    type: {
      type: String,
      enum: ["focus", "shortBreak", "longBreak"],
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    duration: {
      type: Number, // in sec
      required: true,
    },
    mood: {
      type: String,
      enum: ["happy", "neutral", "sad", "focused", "distracted"],
    },
    note: {
      type: String,
      default: '',
    },
    completed: {
      type: Boolean,
      default: true,
    },
    // Learning Journal fields
    reflection: {
      type: String,
      default: '',
      maxlength: 280,
    },
    energyRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    focusQuality: {
      type: Number,
      min: 1,
      max: 5,
    },
    linkedDocumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
    },
    milestone: {
      type: Boolean,
      default: false,
    },
    // Knowledge retention fields
    subject: {
      type: String,
      default: '',
      maxlength: 80,
    },
    tags: {
      type: [String],
      default: [],
    },
    keyInsights: {
      type: String,
      default: '',
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

// Every one of these matches a real query, verified against the controllers
// and services that actually run them — not a guess at what might be useful.
// Before this, Session had zero indexes: every read below was a full
// collection scan, which is fine at hundreds of rows and a genuine
// scalability problem at the millions of session rows 1M active users would
// produce.

// getSessions() / getJournal() in sessionController.js: `{ user, startTime:
// {$gte} }` sorted by `startTime: -1` — the single most common read path,
// one user's own session history.
sessionSchema.index({ user: 1, startTime: -1 });

// leaderboardService.js's cold-start / cache-rebuild aggregation:
// `$match: { user: {$in: [...]}, type: "focus", completed: true, startTime:
// {$gte, $lte} }`. Equality fields (user, type, completed) lead the index,
// the range field (startTime) trails it, per the standard Equality-Sort-Range
// index ordering rule.
sessionSchema.index({ user: 1, type: 1, completed: 1, startTime: 1 });

// Campus Study Hubs daily aggregation in leaderboardService.js scans ALL
// users' sessions for "today" with no `user` filter at all — without this,
// that query is a full collection scan bounded only by a date range, run
// every time the hub cache is cold.
sessionSchema.index({ type: 1, completed: 1, startTime: 1 });

const Session = mongoose.model("Session", sessionSchema);

module.exports = Session;
// ← this is a no-op since the module.exports is already set; we need to edit the schema inline
