const FocusRoom = require("../models/FocusRoom");
const User = require("../models/User");
const RoomMessage = require("../models/RoomMessage");
const { startRoomTimer, pauseRoomTimer, resetRoomTimer, getTimerState } = require("./timerEngine");

function registerRoomHandlers(io, socket) {
  const user = socket.user;

  // Handle joining a room
  socket.on("room:join", async ({ roomId }) => {
    try {
      const room = await FocusRoom.findById(roomId).populate("participants.user", "name picture xp badges");
      if (!room) {
        return socket.emit("error", { message: "Room not found" });
      }

      socket.join(roomId);
      socket.currentRoomId = roomId;

      // Add participant if not already present
      const userIdStr = user._id.toString();
      const existingIdx = room.participants.findIndex(
        (p) => p.user && p.user._id.toString() === userIdStr
      );

      if (existingIdx === -1 && !user.isGuest) {
        room.participants.push({
          user: user._id,
          joinedAt: new Date(),
          status: "idle",
          isMuted: false,
        });
        await room.save();

        // Increment user roomsJoined count
        await User.findByIdAndUpdate(user._id, { $inc: { roomsJoined: 1 } });
      }

      // Sync active timer state if present
      const timerState = getTimerState(roomId);
      if (timerState) {
        socket.emit("room:timer-sync", {
          timeLeft: timerState.timeLeft,
          totalDuration: timerState.totalDuration,
          mode: timerState.mode,
          isActive: timerState.isActive,
        });
      }

      // Sync ambient state
      socket.emit("room:ambient-sync", {
        preset: room.ambientPreset || "none",
        isPlaying: room.ambientPlaying || false,
      });

      // Sync focus goal state
      if (room.focusGoal) {
        socket.emit("room:goal-updated", { goal: room.focusGoal });
      }

      // Broadcast user-joined to room
      io.to(roomId).emit("room:user-joined", {
        user: {
          _id: user._id,
          name: user.name,
          picture: user.picture,
        },
        participantsCount: room.participants.length,
      });
    } catch (err) {
      console.error("room:join error:", err);
      socket.emit("error", { message: "Failed to join room" });
    }
  });

  // Handle room timer controls
  socket.on("room:start-timer", async ({ roomId, durationMinutes }) => {
    startRoomTimer(io, roomId, durationMinutes || 25);
    await FocusRoom.findByIdAndUpdate(roomId, { status: "focusing" });
  });

  socket.on("room:pause-timer", ({ roomId }) => {
    pauseRoomTimer(io, roomId);
  });

  socket.on("room:reset-timer", ({ roomId, durationMinutes }) => {
    resetRoomTimer(io, roomId, durationMinutes || 25);
  });

  // Handle participant status/mute toggle
  socket.on("room:status-update", async ({ roomId, status, isMuted }) => {
    try {
      const room = await FocusRoom.findById(roomId);
      if (room) {
        const p = room.participants.find(
          (part) => part.user && part.user.toString() === user._id.toString()
        );
        if (p) {
          if (status) p.status = status;
          if (typeof isMuted === "boolean") p.isMuted = isMuted;
          await room.save();
        }
      }
    } catch (err) {
      console.error("room:status-update persistence error:", err);
    }

    io.to(roomId).emit("room:participant-status", {
      userId: user._id,
      status,
      isMuted,
    });
  });

  // Handle room focus goal update (host or participants)
  socket.on("room:update-goal", async ({ roomId, targetMinutes, title }) => {
    try {
      const room = await FocusRoom.findById(roomId);
      if (!room) return;
      if (!room.focusGoal) room.focusGoal = {};

      if (targetMinutes && targetMinutes >= 10 && targetMinutes <= 1440) {
        room.focusGoal.targetMinutes = targetMinutes;
      }
      if (typeof title === "string" && title.trim()) {
        room.focusGoal.title = title.trim().substring(0, 80);
      }
      if (room.focusGoal.currentMinutes < room.focusGoal.targetMinutes) {
        room.focusGoal.achieved = false;
      }

      await room.save();
      io.to(roomId).emit("room:goal-updated", { goal: room.focusGoal });
    } catch (err) {
      console.error("room:update-goal error:", err);
    }
  });

  // Handle synchronized room ambient audio
  socket.on("room:set-ambient", async ({ roomId, preset, isPlaying }) => {
    try {
      const room = await FocusRoom.findById(roomId);
      if (!room) return;

      if (preset) room.ambientPreset = preset;
      if (typeof isPlaying === "boolean") room.ambientPlaying = isPlaying;

      await room.save();
      io.to(roomId).emit("room:ambient-sync", {
        preset: room.ambientPreset,
        isPlaying: room.ambientPlaying,
        updatedBy: user.name,
      });
    } catch (err) {
      console.error("room:set-ambient error:", err);
    }
  });

  // Opt-in shared task. Only the title the user explicitly chose to share is relayed;
  // the rest of their task list never leaves their own client.
  socket.on("room:share-task", ({ roomId, title }) => {
    const sharedTask =
      typeof title === "string" && title.trim()
        ? title.trim().substring(0, 80)
        : null;

    io.to(roomId).emit("room:participant-task", {
      userId: user._id,
      sharedTask,
    });
  });

  // Handle room community chat messages across channels (#general, #resources, #pomodoro-logs)
  socket.on("room:chat-message", async ({ roomId, channel = "general", text }) => {
    if (!text || !text.trim()) return;

    try {
      const validChannels = ["general", "resources", "pomodoro-logs"];
      const targetChannel = validChannels.includes(channel) ? channel : "general";
      const trimmedText = text.trim().substring(0, 1000);

      // Determine sender's role in this room
      const room = await FocusRoom.findById(roomId);
      if (!room) return;

      let role = "member";
      if (room.host && room.host.toString() === user._id.toString()) {
        role = "host";
      } else if (user.role === "admin") {
        role = "moderator";
      } else if ((user.level && user.level >= 5) || (user.streak && user.streak >= 7)) {
        role = "scholar";
      }

      // Persist community message
      const savedMsg = await RoomMessage.create({
        room: roomId,
        channel: targetChannel,
        sender: user.isGuest ? null : user._id,
        senderName: user.name || "Anonymous",
        senderPicture: user.picture || "",
        text: trimmedText,
        role,
        createdAt: new Date(),
      });

      io.to(roomId).emit("room:chat-message", {
        id: savedMsg._id.toString(),
        room: roomId,
        channel: targetChannel,
        user: {
          _id: user._id,
          name: user.name,
          picture: user.picture,
          level: user.level || 1,
          streak: user.streak || 0,
          avatarFrame: user.avatarFrame,
        },
        text: trimmedText,
        role,
        pinned: false,
        timestamp: savedMsg.createdAt.toISOString(),
      });
    } catch (err) {
      console.error("room:chat-message error:", err);
    }
  });

  // Real-time message pin / unpin
  socket.on("room:pin-message", async ({ roomId, messageId, pinned }) => {
    try {
      const room = await FocusRoom.findById(roomId);
      if (!room) return;

      const isHost = room.host.toString() === user._id.toString();
      const isAdmin = user.role === "admin";
      if (!isHost && !isAdmin) return;

      const msg = await RoomMessage.findById(messageId);
      if (msg) {
        msg.pinned = typeof pinned === "boolean" ? pinned : !msg.pinned;
        await msg.save();
        io.to(roomId).emit("room:message-pinned", {
          messageId: msg._id.toString(),
          channel: msg.channel,
          pinned: msg.pinned,
          pinnedBy: user.name,
        });
      }
    } catch (err) {
      console.error("room:pin-message error:", err);
    }
  });

  // Handle leaving room
  socket.on("room:leave", async () => {
    if (!socket.currentRoomId) return;

    const roomId = socket.currentRoomId;
    socket.leave(roomId);
    socket.currentRoomId = null;

    try {
      const room = await FocusRoom.findById(roomId);
      if (room && !user.isGuest) {
        room.participants = room.participants.filter(
          (p) => p.user && p.user.toString() !== user._id.toString()
        );
        await room.save();
      }

      io.to(roomId).emit("room:user-left", {
        userId: user._id,
        userName: user.name,
      });
    } catch (err) {
      console.error("room:leave error:", err);
    }
  });

  socket.on("disconnect", async () => {
    if (socket.currentRoomId) {
      socket.emit("room:leave");
    }
  });
}

module.exports = registerRoomHandlers;
