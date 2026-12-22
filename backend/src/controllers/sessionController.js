const asyncHandler = require("express-async-handler");
const Session = require("../models/Session");
const User = require("../models/User");
const Task = require("../models/Task");
const Document = require("../models/Document");
const { awardXP } = require("../services/xpService");
const { ANTI_ABUSE_CONFIG } = require("../config/xpEvents");
const escapeRegex = require("../utils/escapeRegex");

const { domainEventBus, DomainEventBus } = require("../events/domainEventBus");

/** Refs are populated with their title later, so another user's id must never be stored. */
const ownedIdOrUndefined = async (Model, id, userId) =>
  id && (await Model.exists({ _id: id, user: userId })) ? id : undefined;

// @desc    Log a completed session
// @route   POST /api/sessions
// @access  Private
const createSession = asyncHandler(async (req, res) => {
  const { type, startTime, endTime, duration, mood, tag } = req.body;
  // A task deleted mid-session is dropped rather than losing the whole session.
  const task = await ownedIdOrUndefined(Task, req.body.task, req.user._id);

  const session = await Session.create({
    user: req.user._id,
    task,
    type,
    startTime,
    endTime,
    duration,
    mood,
    tag,
  });

  let xpResult = null;

  if (type === "focus" && duration >= ANTI_ABUSE_CONFIG.MIN_SESSION_SECONDS) {
    // Session totals for badges. "Today" is the UTC day, as in awardXP.
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const [userSessions, [today]] = await Promise.all([
      Session.countDocuments({ user: req.user._id, type: "focus" }),
      Session.aggregate([
        { $match: { user: req.user._id, type: "focus", startTime: { $gte: todayStart } } },
        { $group: { _id: null, seconds: { $sum: "$duration" } } },
      ]),
    ]);
    xpResult = await awardXP(req.user._id, 10, "solo_focus_session", {
      totalPomodoroCount: userSessions,
      dailyFocusMinutes: Math.floor((today?.seconds || 0) / 60),
    });
  }

  // Decoupled side-effects (Observer / Domain Event Bus Pattern)
  // Handles leaderboard updates, task pomodoro counters, and data replication asynchronously
  domainEventBus.publish(DomainEventBus.Events.SESSION_COMPLETED, {
    session,
    userId: req.user._id,
    taskId: task,
    duration,
    type,
  });


  res.status(201).json({
    ...session.toObject(),
    xpEarned: xpResult ? xpResult.xpEarned : 0,
    totalXP: xpResult ? xpResult.totalXP : 0,
    level: xpResult ? xpResult.level : 1,
    leveledUp: xpResult ? xpResult.leveledUp : false,
    newlyEarnedBadges: xpResult ? xpResult.newlyEarnedBadges : [],
  });
});

// @desc    Get user sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = asyncHandler(async (req, res) => {
  const { range } = req.query;
  let query = { user: req.user._id };

  if (range) {
    const now = new Date();
    let startDate = new Date();
    if (range === "today") {
      startDate.setHours(0, 0, 0, 0);
    } else if (range === "week") {
      startDate.setDate(now.getDate() - 7);
    } else if (range === "month") {
      startDate.setMonth(now.getMonth() - 1);
    }
    query.startTime = { $gte: startDate };
  }

  const sessions = await Session.find(query)
    .populate("task", "title")
    .sort({ startTime: -1 })
    .lean();

  res.status(200).json(sessions);
});

// @desc    Get session stats
// @route   GET /api/sessions/stats
// @access  Private
const getSessionStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const sessions = await Session.find({ user: userId });

  let totalFocusTime = 0;
  let totalSessions = 0;

  sessions.forEach((s) => {
    if (s.type === "focus") {
      totalFocusTime += s.duration;
      totalSessions += 1;
    }
  });

  res.status(200).json({
    totalFocusTime,
    totalSessions,
  });
});

// @desc    Get a single session
// @route   GET /api/sessions/:id
// @access  Private
const getSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id).populate(
    "task",
    "title",
  );

  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  // Ensure user owns this session
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to access this session");
  }

  res.status(200).json(session);
});

// @desc    Update a session
// @route   PATCH /api/sessions/:id
// @access  Private
const updateSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);

  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  // Ensure user owns this session
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to update this session");
  }

  // Update allowed fields (includes Learning Journal + knowledge retention fields)
  const allowedUpdates = [
    "mood", "endTime", "duration", "task", "note",
    "reflection", "energyRating", "focusQuality", "linkedDocumentId", "milestone",
    "subject", "tags", "keyInsights",
  ];
  if (req.body.task) {
    req.body.task = await ownedIdOrUndefined(Task, req.body.task, req.user._id);
  }
  if (req.body.linkedDocumentId) {
    req.body.linkedDocumentId = await ownedIdOrUndefined(
      Document,
      req.body.linkedDocumentId,
      req.user._id,
    );
  }
  Object.keys(req.body).forEach((key) => {
    if (allowedUpdates.includes(key)) {
      session[key] = req.body[key];
    }
  });

  const updatedSession = await session.save();
  res.status(200).json(updatedSession);
});

// @desc    Delete a session
// @route   DELETE /api/sessions/:id
// @access  Private
const deleteSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);

  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  // Ensure user owns this session
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to delete this session");
  }

  await session.deleteOne();
  res.status(200).json({ message: "Session deleted successfully" });
});

// @desc    Get Learning Journal entries (sessions with reflection or milestone)
// @route   GET /api/sessions/journal
// @access  Private
const getJournal = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 30;
  const skip = (page - 1) * limit;

  // Base filter: only the user's focus sessions that have content
  const filter = {
    user: req.user._id,
    type: 'focus',
    $or: [{ reflection: { $ne: '' } }, { milestone: true }, { subject: { $ne: '' } }],
  };

  // milestone-only filter
  if (req.query.milestones === 'true') {
    delete filter.$or;
    filter.milestone = true;
  }

  // subject filter
  if (req.query.subject) {
    filter.subject = { $regex: escapeRegex(req.query.subject), $options: 'i' };
  }

  // tag filter
  if (req.query.tag) {
    filter.tags = { $in: [req.query.tag] };
  }

  // full-text search across reflection, subject, tags, keyInsights
  if (req.query.search) {
    const re = { $regex: escapeRegex(req.query.search), $options: 'i' };
    filter.$and = [{
      $or: [
        { reflection: re },
        { subject: re },
        { tags: re },
        { keyInsights: re },
      ],
    }];
  }

  // date range filters
  const since = new Date(req.query.since);
  if (!Number.isNaN(since.getTime())) {
    filter.startTime = { $gte: since };
  }

  const [entries, total] = await Promise.all([
    Session.find(filter)
      .populate('task', 'title')
      .populate('linkedDocumentId', 'title')
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(limit),
    Session.countDocuments(filter),
  ]);

  res.status(200).json({
    entries,
    page,
    totalPages: Math.ceil(total / limit),
    total,
  });
});

module.exports = {
  createSession,
  getSessions,
  getSession,
  updateSession,
  deleteSession,
  getSessionStats,
  getJournal,
};
