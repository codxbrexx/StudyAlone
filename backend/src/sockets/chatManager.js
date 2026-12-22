const mongoose = require("mongoose");
const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");
const distributedPresence = require("./distributedPresence");

// In-memory mapping of userId -> Set of active socketIds
const onlineUsers = new Map();
let ioInstance = null;

function isUserOnline(userId) {
  if (!userId) return false;
  const uid = userId.toString();
  const sockets = onlineUsers.get(uid);
  if (sockets && sockets.size > 0) return true;
  return distributedPresence.localSockets.has(uid) && distributedPresence.localSockets.get(uid).size > 0;
}

function getOnlineUserIds() {
  return Array.from(onlineUsers.keys());
}

function notifyDirectMessage(message) {
  if (!ioInstance || !message) return;
  const recipientId = message.recipient?.toString() || message.recipient;
  const senderId = message.sender?.toString() || message.sender;

  if (recipientId) {
    ioInstance.to(`user:${recipientId}`).emit("dm:message", message);
  }
  if (senderId) {
    ioInstance.to(`user:${senderId}`).emit("dm:message", message);
  }
}

function registerChatHandlers(io, socket) {
  ioInstance = io;
  const user = socket.user;

  // Guest users cannot join friends messaging
  if (!user || user.isGuest || !user._id) {
    return;
  }

  const userIdStr = user._id.toString();

  // Track socket connection
  if (!onlineUsers.has(userIdStr)) {
    onlineUsers.set(userIdStr, new Set());
  }
  onlineUsers.get(userIdStr).add(socket.id);

  // Sync to distributed cluster presence
  distributedPresence.userConnected(userIdStr, socket.id).catch((err) => {
    console.warn("[Presence] Failed to sync connected user to cluster:", err.message);
  });

  // Automatically join the user's personal private room
  socket.join(`user:${userIdStr}`);

  // Broadcast presence to mutual friends
  broadcastPresence(io, userIdStr, true);

  // Explicit dm:join event
  socket.on("dm:join", () => {
    socket.join(`user:${userIdStr}`);
    socket.emit("dm:ready", { userId: userIdStr, isOnline: true });
  });

  // Handle direct message send
  socket.on("dm:send", async ({ recipientId, text }, callback) => {
    try {
      if (!recipientId || !mongoose.Types.ObjectId.isValid(recipientId)) {
        const err = { message: "Invalid recipient ID" };
        if (typeof callback === "function") callback({ success: false, error: err.message });
        return socket.emit("dm:error", err);
      }

      if (!text || typeof text !== "string" || !text.trim()) {
        const err = { message: "Message text cannot be empty" };
        if (typeof callback === "function") callback({ success: false, error: err.message });
        return socket.emit("dm:error", err);
      }

      const trimmedText = text.trim().slice(0, 2000);

      // Verify mutual or added friendship
      const senderDoc = await User.findById(user._id).select("friends").lean();
      const isFriend =
        senderDoc &&
        senderDoc.friends &&
        senderDoc.friends.some((fId) => fId.toString() === recipientId.toString());

      if (!isFriend) {
        const err = { message: "You can only send direct messages to accepted friends." };
        if (typeof callback === "function") callback({ success: false, error: err.message });
        return socket.emit("dm:error", err);
      }

      // Persist message
      const chatMessage = await ChatMessage.create({
        sender: user._id,
        recipient: recipientId,
        text: trimmedText,
        read: false,
        createdAt: new Date(),
      });

      const messageData = {
        _id: chatMessage._id.toString(),
        id: chatMessage._id.toString(),
        sender: user._id.toString(),
        recipient: recipientId.toString(),
        text: chatMessage.text,
        read: chatMessage.read,
        createdAt: chatMessage.createdAt.toISOString(),
      };

      // Deliver real-time to recipient and sender
      io.to(`user:${recipientId}`).emit("dm:message", messageData);
      io.to(`user:${userIdStr}`).emit("dm:message", messageData);

      if (typeof callback === "function") {
        callback({ success: true, data: messageData });
      }
    } catch (error) {
      console.error("Socket dm:send error:", error);
      if (typeof callback === "function") {
        callback({ success: false, error: "Failed to send message" });
      }
      socket.emit("dm:error", { message: "Failed to send message" });
    }
  });

  // Handle typing indicator
  socket.on("dm:typing", ({ recipientId, isTyping }) => {
    if (typeof recipientId !== "string") return;
    io.to(`user:${recipientId}`).emit("dm:typing", {
      senderId: userIdStr,
      isTyping: !!isTyping,
    });
  });

  // Handle read acknowledgment
  socket.on("dm:read", async ({ friendId }) => {
    try {
      if (!friendId || !mongoose.Types.ObjectId.isValid(friendId)) return;

      await ChatMessage.updateMany(
        { sender: friendId, recipient: user._id, read: false },
        { $set: { read: true } }
      );

      io.to(`user:${friendId}`).emit("dm:read_ack", {
        readBy: userIdStr,
      });
    } catch (error) {
      console.error("Socket dm:read error:", error);
    }
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    distributedPresence.userDisconnected(userIdStr, socket.id).catch((err) => {
      console.warn("[Presence] Failed to sync disconnected user from cluster:", err.message);
    });

    const userSockets = onlineUsers.get(userIdStr);
    if (userSockets) {
      userSockets.delete(socket.id);
      if (userSockets.size === 0) {
        onlineUsers.delete(userIdStr);
        // User is now fully offline
        broadcastPresence(io, userIdStr, false);
      }
    }
  });
}

/**
 * Broadcasts presence changes to friends of the user
 */
async function broadcastPresence(io, userIdStr, isOnline) {
  try {
    const userDoc = await User.findById(userIdStr).select("friends").lean();
    if (!userDoc || !userDoc.friends || userDoc.friends.length === 0) return;

    userDoc.friends.forEach((friendId) => {
      const friendIdStr = friendId.toString();
      io.to(`user:${friendIdStr}`).emit("presence:update", {
        userId: userIdStr,
        isOnline,
      });
    });
  } catch (err) {
    console.error("Presence broadcast error:", err);
  }
}

module.exports = {
  registerChatHandlers,
  isUserOnline,
  getOnlineUserIds,
  notifyDirectMessage,
};
