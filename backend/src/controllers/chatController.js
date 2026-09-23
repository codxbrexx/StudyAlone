const mongoose = require("mongoose");
const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");
const { isUserOnline, notifyDirectMessage } = require("../sockets/chatManager");

/**
 * GET /api/chat/friends
 * Returns current user's friends list with presence, last message snippet, and unread counts.
 */
const getFriendsConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const user = await User.findById(currentUserId)
      .populate("friends", "name picture xp bio countryFlag country")
      .lean();

    if (!user || !user.friends || user.friends.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const conversations = await Promise.all(
      user.friends.map(async (friend) => {
        const friendId = friend._id;

        const [lastMessage, unreadCount] = await Promise.all([
          ChatMessage.findOne({
            $or: [
              { sender: currentUserId, recipient: friendId },
              { sender: friendId, recipient: currentUserId },
            ],
          })
            .sort({ createdAt: -1 })
            .lean(),
          ChatMessage.countDocuments({
            sender: friendId,
            recipient: currentUserId,
            read: false,
          }),
        ]);

        return {
          friendId: friendId.toString(),
          name: friend.name || "Study Friend",
          picture: friend.picture || "https://github.com/shadcn.png",
          bio: friend.bio || "",
          countryFlag: friend.countryFlag || "🇮🇳",
          xp: friend.xp?.total || 0,
          level: friend.xp?.level || 1,
          isOnline: isUserOnline(friendId),
          unreadCount,
          lastMessage: lastMessage
            ? {
                id: lastMessage._id.toString(),
                text: lastMessage.text,
                sender: lastMessage.sender.toString(),
                createdAt: lastMessage.createdAt,
                read: lastMessage.read,
              }
            : null,
        };
      })
    );

    // Sort conversations: most recent message first, then alphabetical
    conversations.sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.name.localeCompare(b.name);
    });

    res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    console.error("Error fetching friends conversations:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch conversations",
    });
  }
};

/**
 * GET /api/chat/messages/:friendId
 * Returns chronological messages between current user and friend.
 * Enforces friendship validation (returns 403 if not friend).
 */
const getDirectMessages = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { friendId } = req.params;
    const { limit = 50, before } = req.query;

    if (!friendId || !mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid friend ID",
      });
    }

    // Enforce friendship verification
    const user = await User.findById(currentUserId).select("friends").lean();
    const isFriend =
      user &&
      user.friends &&
      user.friends.some((fId) => fId.toString() === friendId.toString());

    if (!isFriend) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view chat messages with accepted friends.",
      });
    }

    const filter = {
      $or: [
        { sender: currentUserId, recipient: friendId },
        { sender: friendId, recipient: currentUserId },
      ],
    };

    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const maxLimit = Math.min(parseInt(limit, 10) || 50, 100);

    const rawMessages = await ChatMessage.find(filter)
      .sort({ createdAt: -1 })
      .limit(maxLimit)
      .lean();

    // Reverse to chronological order (oldest to newest)
    const messages = rawMessages.reverse().map((msg) => ({
      id: msg._id.toString(),
      _id: msg._id.toString(),
      sender: msg.sender.toString(),
      recipient: msg.recipient.toString(),
      text: msg.text,
      read: msg.read,
      createdAt: msg.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error("Error fetching direct messages:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch messages",
    });
  }
};

/**
 * POST /api/chat/messages/:friendId/read
 * Marks unread messages from friend as read.
 */
const markMessagesAsRead = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { friendId } = req.params;

    if (!friendId || !mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid friend ID",
      });
    }

    const result = await ChatMessage.updateMany(
      { sender: friendId, recipient: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({
      success: true,
      updatedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to mark messages as read",
    });
  }
};

/**
 * POST /api/chat/messages/:friendId
 * Sends a message to a friend via REST.
 */
const sendDirectMessage = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { friendId } = req.params;
    const { text } = req.body;

    if (!friendId || !mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid friend ID",
      });
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message text is required",
      });
    }

    // Enforce friendship verification
    const user = await User.findById(currentUserId).select("friends").lean();
    const isFriend =
      user &&
      user.friends &&
      user.friends.some((fId) => fId.toString() === friendId.toString());

    if (!isFriend) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only send messages to accepted friends.",
      });
    }

    const chatMessage = await ChatMessage.create({
      sender: currentUserId,
      recipient: friendId,
      text: text.trim().slice(0, 2000),
      read: false,
      createdAt: new Date(),
    });

    const formattedMessage = {
      id: chatMessage._id.toString(),
      _id: chatMessage._id.toString(),
      sender: currentUserId.toString(),
      recipient: friendId.toString(),
      text: chatMessage.text,
      read: chatMessage.read,
      createdAt: chatMessage.createdAt,
    };

    // Broadcast via socket
    notifyDirectMessage(formattedMessage);

    res.status(201).json({
      success: true,
      data: formattedMessage,
    });
  } catch (error) {
    console.error("Error sending direct message:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to send message",
    });
  }
};

module.exports = {
  getFriendsConversations,
  getDirectMessages,
  markMessagesAsRead,
  sendDirectMessage,
};
