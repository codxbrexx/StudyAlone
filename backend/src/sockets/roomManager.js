const FocusRoom = require("../models/FocusRoom");
const User = require("../models/User");
const RoomMessage = require("../models/RoomMessage");
const { startRoomTimer, pauseRoomTimer, resetRoomTimer, stopRoomTimer, getTimerState } = require("./timerEngine");

function assertMember(socket, roomId) {
  if (!socket.currentRoomId || socket.currentRoomId.toString() !== (roomId || "").toString()) {
    throw new Error("You must be an active member of this room");
  }
}

async function assertHost(roomId, user) {
  if (!user || user.isGuest) {
    throw new Error("Guests cannot perform host actions");
  }
  const room = await FocusRoom.findById(roomId).select("host");
  if (!room) {
    throw new Error("Room not found");
  }
  if (!room.host || room.host.toString() !== user._id.toString()) {
    throw new Error("Only the room host can perform this action");
  }
  return room;
}

async function handleLeave(io, socket, user) {
  if (!socket.currentRoomId) return;

  const roomId = socket.currentRoomId;
  socket.leave(roomId);
  socket.currentRoomId = null;

  try {
    let updatedRoom = null;
    if (user && !user.isGuest && user._id) {
      updatedRoom = await FocusRoom.findByIdAndUpdate(
        roomId,
        { $pull: { participants: { user: user._id } } },
        { returnDocument: "after" }
      );
    } else {
      updatedRoom = await FocusRoom.findById(roomId);
    }

    // FR-22 & FOCUS_ROOM_REVIEW.md §5.5: Empty room recovery
    // If no participants remain in the room, reset status to "waiting" and stop active timer
    if (updatedRoom && (!updatedRoom.participants || updatedRoom.participants.length === 0)) {
      if (updatedRoom.status !== "waiting") {
        updatedRoom.status = "waiting";
        await updatedRoom.save();
      }
      stopRoomTimer(io, roomId);
    }

    io.to(roomId).emit("room:user-left", {
      userId: user?._id,
      userName: user?.name || "Participant",
    });
  } catch (err) {
    console.error("handleLeave error:", err);
  }
}

function registerRoomHandlers(io, socket) {
  const user = socket.user;

  // Handle joining a room (FR-11, FR-12)
  socket.on("room:join", async ({ roomId }) => {
    try {
      const room = await FocusRoom.findById(roomId).populate("participants.user", "name picture xp badges");
      if (!room || room.status === "closed") {
        return socket.emit("error", { message: "Room not found or closed" });
      }

      const userIdStr = user?._id ? user._id.toString() : null;
      const isAlreadyIn = (room.participants || []).some(
        (p) => p.user && (p.user._id ? p.user._id.toString() : p.user.toString()) === userIdStr
      );

      // Enforce maxParticipants (FR-12)
      const maxCap = room.maxParticipants || 25;
      if (!isAlreadyIn && room.participants.length >= maxCap) {
        return socket.emit("error", { message: `Room has reached maximum capacity (${maxCap})` });
      }

      socket.join(roomId);
      socket.currentRoomId = roomId;

      // Add participant atomically if not already present (FR-11)
      if (!isAlreadyIn && !user.isGuest && user._id) {
        await FocusRoom.findByIdAndUpdate(roomId, {
          $push: {
            participants: {
              user: user._id,
              joinedAt: new Date(),
              status: "idle",
              isMuted: false,
            },
          },
        });
        room.participants.push({
          user: {
            _id: user._id,
            name: user.name,
            picture: user.picture,
          },
          joinedAt: new Date(),
          status: "idle",
          isMuted: false,
        });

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

  // Handle room timer controls with member & host guards (FR-2)
  socket.on("room:start-timer", async ({ roomId, durationMinutes }) => {
    try {
      assertMember(socket, roomId);
      await assertHost(roomId, user);
      startRoomTimer(io, roomId, durationMinutes || 25);
      await FocusRoom.findByIdAndUpdate(roomId, { status: "focusing" });
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  socket.on("room:pause-timer", async ({ roomId }) => {
    try {
      assertMember(socket, roomId);
      await assertHost(roomId, user);
      pauseRoomTimer(io, roomId);
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  socket.on("room:reset-timer", async ({ roomId, durationMinutes }) => {
    try {
      assertMember(socket, roomId);
      await assertHost(roomId, user);
      resetRoomTimer(io, roomId, durationMinutes || 25);
      await FocusRoom.findByIdAndUpdate(roomId, { status: "waiting" });
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  // Handle participant status/mute toggle (member only)
  socket.on("room:status-update", async ({ roomId, status, isMuted }) => {
    try {
      assertMember(socket, roomId);
      if (user && !user.isGuest && user._id) {
        const updateFields = {};
        if (status) updateFields["participants.$.status"] = status;
        if (typeof isMuted === "boolean") updateFields["participants.$.isMuted"] = isMuted;

        if (Object.keys(updateFields).length > 0) {
          await FocusRoom.updateOne(
            { _id: roomId, "participants.user": user._id },
            { $set: updateFields }
          );
        }
      }

      io.to(roomId).emit("room:participant-status", {
        userId: user._id,
        status,
        isMuted,
      });
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  // Handle room focus goal update (host only - FR-3)
  socket.on("room:update-goal", async ({ roomId, targetMinutes, title }) => {
    try {
      assertMember(socket, roomId);
      await assertHost(roomId, user);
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
      socket.emit("error", { message: err.message });
    }
  });

  // Handle synchronized room ambient audio (host only - FR-3)
  socket.on("room:set-ambient", async ({ roomId, preset, isPlaying }) => {
    try {
      assertMember(socket, roomId);
      await assertHost(roomId, user);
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
      socket.emit("error", { message: err.message });
    }
  });

  // Opt-in shared task (member only)
  socket.on("room:share-task", ({ roomId, title }) => {
    try {
      assertMember(socket, roomId);
      const sharedTask =
        typeof title === "string" && title.trim()
          ? title.trim().substring(0, 80)
          : null;

      io.to(roomId).emit("room:participant-task", {
        userId: user._id,
        sharedTask,
      });
    } catch (err) {
      socket.emit("error", { message: err.message });
    }
  });

  // Handle room community chat messages across channels (member only - FR-3)
  socket.on("room:chat-message", async ({ roomId, channel = "general", text }) => {
    if (!text || !text.trim()) return;

    try {
      assertMember(socket, roomId);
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
      socket.emit("error", { message: err.message });
    }
  });

  // Real-time message pin / unpin (host or admin only)
  socket.on("room:pin-message", async ({ roomId, messageId, pinned }) => {
    try {
      assertMember(socket, roomId);
      const room = await FocusRoom.findById(roomId);
      if (!room) return;

      const isHost = room.host.toString() === user._id.toString();
      const isAdmin = user.role === "admin";
      if (!isHost && !isAdmin) {
        return socket.emit("error", { message: "Only the host or admin can pin messages" });
      }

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
      socket.emit("error", { message: err.message });
    }
  });

  // Handle leaving room (FR-1)
  socket.on("room:leave", async () => {
    await handleLeave(io, socket, user);
  });

  // Handle socket disconnect (FR-1: invoke leave logic directly)
  socket.on("disconnect", async () => {
    await handleLeave(io, socket, user);
  });
}

module.exports = registerRoomHandlers;
