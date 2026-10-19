const asyncHandler = require("express-async-handler");
const FocusRoom = require("../models/FocusRoom");
const RoomMessage = require("../models/RoomMessage");
const { stopRoomTimer } = require("../sockets/timerEngine");
const { isFirebaseConfigured } = require("../config/firebase");
const roomRepository = require("../infrastructure/firestore/roomRepository");

// @desc    Get all public or stream focus rooms (FR-5: private rooms restricted to member/host)
// @route   GET /api/rooms
// @access  Private
const getRooms = asyncHandler(async (req, res) => {
  const { stream, visibility } = req.query;
  const filter = { status: { $ne: "closed" } };

  if (stream && stream !== "all") {
    filter.stream = stream;
  }

  if (visibility === "private") {
    filter.visibility = "private";
    filter.$or = [
      { host: req.user._id },
      { "participants.user": req.user._id },
    ];
  } else if (visibility && visibility !== "all") {
    filter.visibility = visibility;
  } else {
    // Default: public or stream rooms, plus private rooms the user belongs to
    filter.$or = [
      { visibility: { $in: ["public", "stream"] } },
      { visibility: "private", host: req.user._id },
      { visibility: "private", "participants.user": req.user._id },
    ];
  }

  const rooms = await FocusRoom.find(filter)
    .populate("host", "name picture")
    .populate("participants.user", "name picture")
    .lean();

  // Rank by liveness (FR-18, FOCUS_ROOM_REVIEW.md §5.1):
  // 1. Active sessions (focusing > break > waiting)
  // 2. Active participant count (descending)
  // 3. Preferred stream matching
  // 4. Creation date fallback
  rooms.sort((a, b) => {
    const statusWeight = (s) => (s === "focusing" ? 3 : s === "break" ? 2 : 1);
    const weightDiff = statusWeight(b.status) - statusWeight(a.status);
    if (weightDiff !== 0) return weightDiff;

    const pA = (a.participants || []).length;
    const pB = (b.participants || []).length;
    if (pB !== pA) return pB - pA;

    if (stream && stream !== "all") {
      const matchA = a.stream === stream ? 1 : 0;
      const matchB = b.stream === stream ? 1 : 0;
      if (matchB !== matchA) return matchB - matchA;
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  res.status(200).json(rooms);
});

// @desc    Create a new focus room
// @route   POST /api/rooms
// @access  Private
const createRoom = asyncHandler(async (req, res) => {
  const { name, description, maxParticipants, visibility, stream, timerConfig, ambientPreset } = req.body;

  if (!name || !name.trim()) {
    res.status(400);
    throw new Error("Room name is required");
  }

  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
  const inviteCode = visibility === "private" ? Math.random().toString(36).substring(2, 8).toUpperCase() : undefined;

  const room = await FocusRoom.create({
    name: name.trim(),
    slug,
    description: description ? description.trim() : "",
    host: req.user._id,
    maxParticipants: maxParticipants || 25,
    visibility: visibility || "public",
    stream: stream || null,
    inviteCode,
    timerConfig: timerConfig || {
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      autoStart: false,
    },
    ambientPreset: ambientPreset || "none",
    participants: [
      {
        user: req.user._id,
        status: "idle",
      },
    ],
  });

  const populatedRoom = await FocusRoom.findById(room._id)
    .populate("host", "name picture")
    .populate("participants.user", "name picture");

  if (isFirebaseConfigured) {
    roomRepository
      .createRoom({
        id: room._id.toString(),
        name: room.name,
        code: room.slug || room.inviteCode,
        hostId: req.user._id.toString(),
        isPrivate: room.visibility === "private",
        maxParticipants: room.maxParticipants,
      })
      .catch((err) => console.warn("[FirestoreSync] Room create failed:", err.message));
  }

  res.status(201).json(populatedRoom);
});

// @desc    Get single focus room by ID or Slug (FR-5: private access guarded)
// @route   GET /api/rooms/:id
// @access  Private
const getRoomById = asyncHandler(async (req, res) => {
  let room = await FocusRoom.findById(req.params.id)
    .populate("host", "name picture")
    .populate("participants.user", "name picture xp badges");

  if (!room) {
    room = await FocusRoom.findOne({ slug: req.params.id })
      .populate("host", "name picture")
      .populate("participants.user", "name picture xp badges");
  }

  if (!room) {
    res.status(404);
    throw new Error("Focus room not found");
  }

  // Gate private rooms: host, member, or matching invite code required (FR-5)
  if (room.visibility === "private") {
    const isHost = room.host && (room.host._id ? room.host._id.toString() : room.host.toString()) === req.user._id.toString();
    const isMember = (room.participants || []).some(
      (p) => p.user && (p.user._id ? p.user._id.toString() : p.user.toString()) === req.user._id.toString()
    );
    const codeProvided = req.query.code || req.headers["x-room-invite-code"];
    const isCodeValid = room.inviteCode && codeProvided === room.inviteCode;

    if (!isHost && !isMember && !isCodeValid) {
      res.status(403);
      throw new Error("This is a private focus room. Valid invite code or membership required.");
    }
  }

  res.status(200).json(room);
});

// @desc    Close / Delete a focus room (Host only, FR-6: stops timer)
// @route   DELETE /api/rooms/:id
// @access  Private
const closeRoom = asyncHandler(async (req, res) => {
  const room = await FocusRoom.findById(req.params.id);

  if (!room) {
    res.status(404);
    throw new Error("Focus room not found");
  }

  if (room.host.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Only the room host can close this room");
  }

  room.status = "closed";
  await room.save();

  // Stop active room timer if running (FR-6)
  const io = req.app.get("io");
  stopRoomTimer(io, room._id.toString());

  res.status(200).json({ message: "Room closed successfully", roomId: room._id });
});

// @desc    Update room focus goal (Host only - FR-3)
// @route   PATCH /api/rooms/:id/goal
// @access  Private
const updateRoomGoal = asyncHandler(async (req, res) => {
  const { targetMinutes, title } = req.body;
  const room = await FocusRoom.findById(req.params.id);

  if (!room) {
    res.status(404);
    throw new Error("Focus room not found");
  }

  // Host guard (FR-3)
  if (room.host.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Only the room host can update the focus goal");
  }

  if (!room.focusGoal) {
    room.focusGoal = {
      targetMinutes: 120,
      currentMinutes: 0,
      title: "Collective Focus Target",
      achieved: false,
    };
  }

  if (targetMinutes !== undefined) {
    const mins = Number(targetMinutes);
    if (isNaN(mins) || mins < 10 || mins > 1440) {
      res.status(400);
      throw new Error("targetMinutes must be between 10 and 1440");
    }
    room.focusGoal.targetMinutes = mins;
  }

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      res.status(400);
      throw new Error("Goal title cannot be empty");
    }
    room.focusGoal.title = title.trim().substring(0, 80);
  }

  if (room.focusGoal.currentMinutes < room.focusGoal.targetMinutes) {
    room.focusGoal.achieved = false;
  }

  await room.save();
  res.status(200).json(room.focusGoal);
});

// @desc    Get room-level leaderboard (FR-5: private access guarded)
// @route   GET /api/rooms/:id/leaderboard
// @access  Private
const getRoomLeaderboard = asyncHandler(async (req, res) => {
  let room = await FocusRoom.findById(req.params.id)
    .populate("participants.user", "name picture xp level badges streak avatarFrame");

  if (!room) {
    room = await FocusRoom.findOne({ slug: req.params.id })
      .populate("participants.user", "name picture xp level badges streak avatarFrame");
  }

  if (!room) {
    res.status(404);
    throw new Error("Focus room not found");
  }

  // Gate private rooms (FR-5)
  if (room.visibility === "private") {
    const isHost = room.host && room.host.toString() === req.user._id.toString();
    const isMember = (room.participants || []).some(
      (p) => p.user && (p.user._id ? p.user._id.toString() : p.user.toString()) === req.user._id.toString()
    );
    if (!isHost && !isMember) {
      res.status(403);
      throw new Error("Access denied to private room leaderboard");
    }
  }

  // Rank participants by focusMinutes (desc), then xpEarned (desc)
  const ranked = (room.participants || [])
    .filter((p) => p.user)
    .map((p) => ({
      user: {
        _id: p.user._id,
        name: p.user.name,
        picture: p.user.picture,
        level: p.user.level || 1,
        streak: p.user.streak || 0,
        badges: p.user.badges || [],
        avatarFrame: p.user.avatarFrame,
      },
      status: p.status || "idle",
      focusMinutes: p.focusMinutes || 0,
      xpEarned: p.xpEarned || 0,
      joinedAt: p.joinedAt,
    }))
    .sort((a, b) => b.focusMinutes - a.focusMinutes || b.xpEarned - a.xpEarned);

  // Add rank numbers
  const leaderboard = ranked.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));

  res.status(200).json({
    roomId: room._id,
    roomName: room.name,
    focusGoal: room.focusGoal,
    leaderboard,
  });
});

// @desc    Get channel message history for a focus room (FR-5: private access guarded)
// @route   GET /api/rooms/:id/messages
// @access  Private
const getRoomMessages = asyncHandler(async (req, res) => {
  const { channel = "general", limit = 50 } = req.query;
  const room = await FocusRoom.findById(req.params.id);

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  // Gate private rooms (FR-5)
  if (room.visibility === "private") {
    const isHost = room.host && room.host.toString() === req.user._id.toString();
    const isMember = (room.participants || []).some(
      (p) => p.user && p.user.toString() === req.user._id.toString()
    );
    if (!isHost && !isMember) {
      res.status(403);
      throw new Error("Access denied to private room message history");
    }
  }

  const validChannels = ["general", "resources", "pomodoro-logs"];
  const targetChannel = validChannels.includes(channel) ? channel : "general";

  const messages = await RoomMessage.find({
    room: room._id,
    channel: targetChannel,
  })
    .populate("sender", "name picture level streak avatarFrame")
    .sort({ createdAt: 1 })
    .limit(Math.min(parseInt(limit, 10) || 50, 100));

  res.status(200).json(messages);
});

// @desc    Pin or unpin a room message
// @route   PATCH /api/rooms/:id/messages/:messageId/pin
// @access  Private (Host or Admin only)
const pinRoomMessage = asyncHandler(async (req, res) => {
  const room = await FocusRoom.findById(req.params.id);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  const isHost = room.host.equals(req.user._id);
  const isAdmin = req.user.role === "admin";
  if (!isHost && !isAdmin) {
    res.status(403);
    throw new Error("Only the room host can pin announcements");
  }

  const message = await RoomMessage.findOne({
    _id: req.params.messageId,
    room: room._id,
  });

  if (!message) {
    res.status(404);
    throw new Error("Message not found");
  }

  message.pinned = !message.pinned;
  await message.save();

  res.status(200).json(message);
});

module.exports = {
  getRooms,
  createRoom,
  getRoomById,
  closeRoom,
  updateRoomGoal,
  getRoomLeaderboard,
  getRoomMessages,
  pinRoomMessage,
};
