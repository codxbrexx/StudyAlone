const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
const {
  getFriendsConversations,
  getDirectMessages,
  markMessagesAsRead,
  sendDirectMessage,
} = require("../controllers/chatController");
const {
  friendIdParamSchema,
  chatDirectMessageBodySchema,
} = require("../validation/schemas");

// All chat routes require user authentication
router.use(protect);

// GET /api/chat/friends - Get friend roster with last message and unread counts
router.get("/friends", apiLimiter, getFriendsConversations);

// GET /api/chat/messages/:friendId - Get direct message history with friend
router.get(
  "/messages/:friendId",
  apiLimiter,
  validate({ params: friendIdParamSchema }),
  getDirectMessages
);

// POST /api/chat/messages/:friendId/read - Mark messages as read
router.post(
  "/messages/:friendId/read",
  apiLimiter,
  validate({ params: friendIdParamSchema }),
  markMessagesAsRead
);

// POST /api/chat/messages/:friendId - Send a message via REST
router.post(
  "/messages/:friendId",
  apiLimiter,
  validate({ params: friendIdParamSchema, body: chatDirectMessageBodySchema }),
  sendDirectMessage
);

module.exports = router;

