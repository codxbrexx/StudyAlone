const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const ConsentLog = require('../models/ConsentLog');
const User = require('../models/User');
const Task = require('../models/Task');
const Session = require('../models/Session');
const Feedback = require('../models/Feedback');
const Note = require('../models/Note');
const WorkLog = require('../models/WorkLog');
const { deleteAccount } = require('../services/accountService');
const { clearAuthCookie } = require('../utils/generateToken');

// Helper for optional auth
const getUserIdFromToken = (req) => {
  let token = req.cookies?.jwt;
  if (!token && req.headers?.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded.userId;
    } catch (error) {
      return null;
    }
  }
  return null;
};

// POST /api/gdpr/log-consent - Logs user cookie preferences
router.post('/log-consent', asyncHandler(async (req, res) => {
  const { preferences } = req.body || {};
  let userId = null;
  try {
    userId = getUserIdFromToken(req);
  } catch (err) {
    userId = null;
  }
  
  const consent = new ConsentLog({
    userId: userId || null,
    ipAddress: req.ip || req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || '',
    userAgent: req.get('user-agent') || '',
    preferences: preferences || { essential: true },
    timestamp: new Date(),
  });
  
  await consent.save();
  res.status(201).json({ id: consent._id });
}));

// GET /api/gdpr/export - Download user data as JSON
router.get('/export', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  // Owner field names differ per model: Task/Session/Feedback/WorkLog use `user`,
  // Note uses `userId`. Querying the wrong one silently matches nothing.
  const [tasks, sessions, feedback, notes, workLogs] = await Promise.all([
    Task.find({ user: req.user._id }),
    Session.find({ user: req.user._id }),
    Feedback.find({ user: req.user._id }),
    Note.find({ userId: req.user._id }),
    WorkLog.find({ user: req.user._id }),
  ]);
  
  const data = {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    tasks,
    sessions,
    feedback,
    notes,
    workLogs,
  };
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=StudyAlone-data.json');
  res.json(data);
}));

// DELETE /api/gdpr/delete - Permanent deletion with cascade
router.delete('/delete', protect, asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await deleteAccount(userId);

  // Clear auth cookie
  clearAuthCookie(res);
  
  res.json({ message: 'Your account and all data has been permanently deleted' });
}));

module.exports = router;
