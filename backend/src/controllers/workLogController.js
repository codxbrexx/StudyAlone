const asyncHandler = require("express-async-handler");
const WorkLog = require("../models/WorkLog");
const { isFirebaseConfigured } = require("../config/firebase");
const workLogRepository = require("../infrastructure/firestore/workLogRepository");

// @desc    Clock in
// @route   POST /api/clock/start
// @access  Private
const startClock = asyncHandler(async (req, res) => {
  const activeLog = await WorkLog.findOne({
    user: req.user._id,
    endTime: { $exists: false },
  });
  if (activeLog) {
    res.status(400);
    throw new Error("Already clocked in");
  }

  const log = await WorkLog.create({
    user: req.user._id,
    startTime: new Date(),
  });

  if (isFirebaseConfigured) {
    workLogRepository
      .createWorkLog({
        id: log._id.toString(),
        userId: req.user._id.toString(),
        startTime: log.startTime,
      })
      .catch((err) => console.warn("[FirestoreSync] Clock-in sync failed:", err.message));
  }

  res.status(201).json(log);
});

// @desc    Clock out
// @route   POST /api/clock/stop
// @access  Private
const stopClock = asyncHandler(async (req, res) => {
  const activeLog = await WorkLog.findOne({
    user: req.user._id,
    endTime: { $exists: false },
  });
  if (!activeLog) {
    res.status(400);
    throw new Error("Not clocked in");
  }

  activeLog.endTime = new Date();
  activeLog.duration = (activeLog.endTime - activeLog.startTime) / 1000;
  activeLog.notes = req.body.notes;
  activeLog.breakTime = req.body.breakTime || 0;
  await activeLog.save();

  if (isFirebaseConfigured) {
    workLogRepository
      .clockOutWorkLog(activeLog._id.toString(), activeLog.endTime, activeLog.breakTime)
      .catch((err) => console.warn("[FirestoreSync] Clock-out sync failed:", err.message));
  }

  // Award XP and maintain focus streak for clock-in work
  try {
    const { awardXP } = require("../services/xpService");
    const minutes = Math.max(1, Math.round(activeLog.duration / 60));
    await awardXP(req.user._id, Math.min(minutes * 2, 100), "work_clock", { duration: activeLog.duration });
  } catch (err) {
    console.error("Error awarding XP on clock stop:", err);
  }

  res.status(200).json(activeLog);
});

// @desc    Get logs
// @route   GET /api/clock/logs
// @access  Private
const getWorkLogs = asyncHandler(async (req, res) => {
  const logs = await WorkLog.find({ user: req.user._id })
    .sort({ startTime: -1 })
    .lean();
  res.status(200).json(logs);
});

module.exports = {
  startClock,
  stopClock,
  getWorkLogs,
};

