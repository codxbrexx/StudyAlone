const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getFriendsConversations,
  getDirectMessages,
  markMessagesAsRead,
  sendDirectMessage,
} = require("../controllers/chatController");

// All chat routes require user authentication
router.use(protect);

// GET /api/chat/friends - Get friend roster with last message and unread counts
router.get("/friends", getFriendsConversations);

// GET /api/chat/messages/:friendId - Get direct message history with friend
router.get("/messages/:friendId", getDirectMessages);

// POST /api/chat/messages/:friendId/read - Mark messages as read
router.post("/messages/:friendId/read", markMessagesAsRead);

// POST /api/chat/messages/:friendId - Send a message via REST
router.post("/messages/:friendId", sendDirectMessage);

module.exports = router;
