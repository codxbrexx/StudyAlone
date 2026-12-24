const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const FocusRoom = require("../src/models/FocusRoom");
const jwt = require("jsonwebtoken");
const {
  calculateSynergy,
  startRoomTimer,
  pauseRoomTimer,
  stopRoomTimer,
  getTimerState,
} = require("../src/sockets/timerEngine");
const registerRoomHandlers = require("../src/sockets/roomManager");

describe("Focus Room Security & Timer Engine Tests (FR-1 to FR-6, FR-9, FR-11, FR-12, FR-13)", () => {
  let mongoServer;
  let hostUser;
  let memberUser;
  let outsiderUser;
  let hostToken;
  let memberToken;
  let outsiderToken;

  beforeAll(async () => {
    process.env.JWT_SECRET = "testsecret-room-security-jwt-1234";
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    hostUser = await User.create({
      name: "Host User",
      email: "host@example.com",
      password: "password123",
      xp: 100,
    });

    memberUser = await User.create({
      name: "Member User",
      email: "member@example.com",
      password: "password123",
      xp: 50,
    });

    outsiderUser = await User.create({
      name: "Outsider User",
      email: "outsider@example.com",
      password: "password123",
      xp: 0,
    });

    hostToken = jwt.sign({ userId: hostUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    memberToken = jwt.sign({ userId: memberUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    outsiderToken = jwt.sign({ userId: outsiderUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  afterEach(async () => {
    await FocusRoom.deleteMany({});
  });

  describe("FR-5 & FR-26: Private Room Access Control", () => {
    it("should NOT return private rooms to an uninvited outsider in GET /api/rooms", async () => {
      await FocusRoom.create({
        name: "Secret Study Room",
        slug: "secret-study-room",
        host: hostUser._id,
        visibility: "private",
        inviteCode: "SECRET1",
        participants: [{ user: hostUser._id }, { user: memberUser._id }],
      });

      await FocusRoom.create({
        name: "Public Study Room",
        slug: "public-study-room",
        host: hostUser._id,
        visibility: "public",
        participants: [{ user: hostUser._id }],
      });

      const res = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${outsiderToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].name).toBe("Public Study Room");
    });

    it("should allow host and participants to see their private room in GET /api/rooms", async () => {
      await FocusRoom.create({
        name: "Secret Study Room",
        slug: "secret-study-room",
        host: hostUser._id,
        visibility: "private",
        inviteCode: "SECRET1",
        participants: [{ user: hostUser._id }, { user: memberUser._id }],
      });

      const hostRes = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${hostToken}`);
      expect(hostRes.body.some((r) => r.name === "Secret Study Room")).toBe(true);

      const memberRes = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${memberToken}`);
      expect(memberRes.body.some((r) => r.name === "Secret Study Room")).toBe(true);
    });

    it("should deny outsider access to GET /api/rooms/:id for private room without invite code", async () => {
      const privateRoom = await FocusRoom.create({
        name: "Secret Room",
        slug: "secret-room",
        host: hostUser._id,
        visibility: "private",
        inviteCode: "SECRETCODE",
        participants: [{ user: hostUser._id }],
      });

      const res = await request(app)
        .get(`/api/rooms/${privateRoom._id}`)
        .set("Authorization", `Bearer ${outsiderToken}`);

      expect(res.statusCode).toBe(403);

      const validRes = await request(app)
        .get(`/api/rooms/${privateRoom._id}?code=SECRETCODE`)
        .set("Authorization", `Bearer ${outsiderToken}`);

      expect(validRes.statusCode).toBe(200);
      expect(validRes.body.name).toBe("Secret Room");
    });
  });

  describe("FR-3: Host-Only Goal Updates on REST", () => {
    it("should prevent non-host from updating room goal via PATCH /api/rooms/:id/goal", async () => {
      const room = await FocusRoom.create({
        name: "Goal Test Room",
        slug: "goal-test-room",
        host: hostUser._id,
        participants: [{ user: hostUser._id }, { user: memberUser._id }],
      });

      const res = await request(app)
        .patch(`/api/rooms/${room._id}/goal`)
        .set("Authorization", `Bearer ${memberToken}`)
        .send({ targetMinutes: 150 });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toMatch(/only the room host/i);

      const hostRes = await request(app)
        .patch(`/api/rooms/${room._id}/goal`)
        .set("Authorization", `Bearer ${hostToken}`)
        .send({ targetMinutes: 150 });

      expect(hostRes.statusCode).toBe(200);
      expect(hostRes.body.targetMinutes).toBe(150);
    });
  });

  describe("FR-6: Closing a Room Stops Its Timer", () => {
    it("should stop running timer when host closes room", async () => {
      const room = await FocusRoom.create({
        name: "Room To Close",
        slug: "room-to-close",
        host: hostUser._id,
      });

      const mockIo = {
        to: () => ({ emit: jest.fn() }),
      };

      startRoomTimer(mockIo, room._id.toString(), 25);
      expect(getTimerState(room._id.toString())).not.toBeNull();

      const res = await request(app)
        .delete(`/api/rooms/${room._id}`)
        .set("Authorization", `Bearer ${hostToken}`);

      expect(res.statusCode).toBe(200);
      expect(getTimerState(room._id.toString())).toBeNull();
    });
  });

  describe("FR-1 & FR-23: Disconnect and Leave Atomic Cleanup", () => {
    it("should atomically remove participant from room on disconnect/leave", async () => {
      const room = await FocusRoom.create({
        name: "Disconnect Room",
        slug: "disconnect-room",
        host: hostUser._id,
        participants: [
          { user: hostUser._id, status: "idle" },
          { user: memberUser._id, status: "idle" },
        ],
      });

      const handlers = {};
      const mockSocket = {
        user: memberUser,
        currentRoomId: room._id.toString(),
        join: jest.fn(),
        leave: jest.fn((roomId) => {
          expect(roomId).toBe(room._id.toString());
        }),
        emit: jest.fn(),
        on: (event, handler) => {
          handlers[event] = handler;
        },
      };

      const emittedEvents = [];
      const mockIo = {
        in: () => ({ fetchSockets: async () => [] }),
        to: () => ({
          emit: (event, data) => emittedEvents.push({ event, data }),
        }),
      };

      registerRoomHandlers(mockIo, mockSocket);

      expect(handlers["disconnect"]).toBeDefined();
      await handlers["disconnect"]();

      expect(mockSocket.currentRoomId).toBeNull();
      const updatedRoom = await FocusRoom.findById(room._id);
      expect(updatedRoom.participants.length).toBe(1);
      expect(updatedRoom.participants[0].user.toString()).toBe(hostUser._id.toString());
    });
  });

  describe("FR-2 & FR-24: Host and Member Guards on Timer Controls", () => {
    it("should emit error if non-host or non-member attempts to start timer", async () => {
      const room = await FocusRoom.create({
        name: "Guard Test Room",
        slug: "guard-test-room",
        host: hostUser._id,
        participants: [{ user: hostUser._id }, { user: memberUser._id }],
      });

      const handlers = {};
      const emittedErrors = [];
      const mockSocket = {
        user: memberUser,
        currentRoomId: room._id.toString(),
        join: jest.fn(),
        leave: jest.fn(),
        emit: (event, payload) => {
          if (event === "error") emittedErrors.push(payload);
        },
        on: (event, handler) => {
          handlers[event] = handler;
        },
      };

      const mockIo = {
        to: () => ({ emit: jest.fn() }),
      };

      registerRoomHandlers(mockIo, mockSocket);

      await handlers["room:start-timer"]({ roomId: room._id.toString(), durationMinutes: 25 });

      expect(emittedErrors.length).toBe(1);
      expect(emittedErrors[0].message).toMatch(/only the room host/i);
    });

    it("should emit error if non-member attempts to start timer for another room", async () => {
      const room = await FocusRoom.create({
        name: "Guard Test Room 2",
        slug: "guard-test-room-2",
        host: hostUser._id,
        participants: [{ user: hostUser._id }],
      });

      const handlers = {};
      const emittedErrors = [];
      const mockSocket = {
        user: hostUser,
        currentRoomId: null,
        join: jest.fn(),
        leave: jest.fn(),
        emit: (event, payload) => {
          if (event === "error") emittedErrors.push(payload);
        },
        on: (event, handler) => {
          handlers[event] = handler;
        },
      };

      const mockIo = {
        to: () => ({ emit: jest.fn() }),
      };

      registerRoomHandlers(mockIo, mockSocket);

      await handlers["room:start-timer"]({ roomId: room._id.toString(), durationMinutes: 25 });

      expect(emittedErrors.length).toBe(1);
      expect(emittedErrors[0].message).toMatch(/must be an active member/i);
    });
  });

  describe("FR-12: Enforce maxParticipants on Join", () => {
    it("should reject join when room is at capacity", async () => {
      const room = await FocusRoom.create({
        name: "Full Room",
        slug: "full-room",
        host: hostUser._id,
        maxParticipants: 2,
        participants: [
          { user: hostUser._id, status: "idle" },
          { user: memberUser._id, status: "idle" },
        ],
      });

      const handlers = {};
      const emittedErrors = [];
      const mockSocket = {
        user: outsiderUser,
        currentRoomId: null,
        join: jest.fn(),
        leave: jest.fn(),
        emit: (event, payload) => {
          if (event === "error") emittedErrors.push(payload);
        },
        on: (event, handler) => {
          handlers[event] = handler;
        },
      };

      const mockIo = {
        to: () => ({ emit: jest.fn() }),
      };

      registerRoomHandlers(mockIo, mockSocket);

      await handlers["room:join"]({ roomId: room._id.toString() });

      expect(emittedErrors.length).toBe(1);
      expect(emittedErrors[0].message).toMatch(/maximum capacity/i);
    });
  });

  describe("FR-4 & FR-25: XP Award Exclusivity for Focusing Participants", () => {
    it("should award XP only to focusing participants, leaving idle/away participants unawarded", async () => {
      const room = await FocusRoom.create({
        name: "XP Test Room",
        slug: "xp-test-room",
        host: hostUser._id,
        participants: [
          { user: hostUser._id, status: "focusing", xpEarned: 0, focusMinutes: 0 },
          { user: memberUser._id, status: "idle", xpEarned: 0, focusMinutes: 0 },
        ],
      });

      const initialHostUser = await User.findById(hostUser._id);
      const initialMemberUser = await User.findById(memberUser._id);
      const initialHostXP = (initialHostUser.xp && initialHostUser.xp.total) || 0;
      const initialMemberXP = (initialMemberUser.xp && initialMemberUser.xp.total) || 0;

      const mockIo = {
        to: () => ({ emit: jest.fn() }),
      };

      // Start a 1-second focus timer
      startRoomTimer(mockIo, room._id.toString(), 1 / 60, "focus");

      // Wait 1.3 seconds for interval tick and completion
      await new Promise((resolve) => setTimeout(resolve, 1300));

      const updatedHostUser = await User.findById(hostUser._id);
      const updatedMemberUser = await User.findById(memberUser._id);

      // Focusing host should have received XP
      expect(updatedHostUser.xp.total).toBeGreaterThan(initialHostXP);

      // Idle member should NOT have received XP
      expect((updatedMemberUser.xp && updatedMemberUser.xp.total) || 0).toBe(initialMemberXP);

      // Verify room participants stats
      const updatedRoom = await FocusRoom.findById(room._id);
      const hostP = updatedRoom.participants.find((p) => p.user.toString() === hostUser._id.toString());
      const memberP = updatedRoom.participants.find((p) => p.user.toString() === memberUser._id.toString());
      expect(hostP.xpEarned).toBeGreaterThan(0);
      expect(memberP.xpEarned).toBe(0);
    });
  });

  describe("DEC-4 & §4.3: Synergy Multiplier Calculation", () => {
    it("should calculate correct multipliers and bonus XP for different squad sizes", () => {
      const solo = calculateSynergy(1);
      expect(solo.multiplier).toBe(1.0);
      expect(solo.bonusXP).toBe(0);

      const duo = calculateSynergy(2);
      expect(duo.multiplier).toBe(1.2);
      expect(duo.bonusXP).toBe(3);

      const trio = calculateSynergy(3);
      expect(trio.multiplier).toBe(1.35);
      expect(trio.bonusXP).toBe(5);

      const squad = calculateSynergy(5);
      expect(squad.multiplier).toBe(1.5);
      expect(squad.bonusXP).toBe(10);

      // Verify formula: Math.round(15 * multiplier) + bonusXP
      const baseXP = 15;
      const squadTotalXP = Math.round(baseXP * squad.multiplier) + squad.bonusXP;
      expect(squadTotalXP).toBe(33); // 23 + 10 = 33
    });
  });

  describe("FR-18 & §5.1: Lobby Liveness Ranking", () => {
    it("should rank active focusing rooms above empty waiting rooms in GET /api/rooms", async () => {
      // Create empty waiting room
      const emptyRoom = await FocusRoom.create({
        name: "Empty Waiting Room",
        slug: "empty-waiting-room",
        host: hostUser._id,
        status: "waiting",
        participants: [],
      });

      // Create active focusing room with participants
      const activeRoom = await FocusRoom.create({
        name: "Active Focusing Room",
        slug: "active-focusing-room",
        host: memberUser._id,
        status: "focusing",
        participants: [{ user: memberUser._id, status: "focusing" }],
      });

      const res = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${hostToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);

      const activeIndex = res.body.findIndex((r) => r._id === activeRoom._id.toString());
      const emptyIndex = res.body.findIndex((r) => r._id === emptyRoom._id.toString());

      // Active focusing room must be ranked before empty waiting room
      expect(activeIndex).toBeGreaterThanOrEqual(0);
      expect(emptyIndex).toBeGreaterThanOrEqual(0);
      expect(activeIndex).toBeLessThan(emptyIndex);
    });
  });

  describe("FR-22 & §5.5: Empty Room Recovery on Last Leave", () => {
    it("should reset room status to waiting and terminate timer when the last participant leaves", async () => {
      const room = await FocusRoom.create({
        name: "Single User Room",
        slug: "single-user-room",
        host: hostUser._id,
        status: "focusing",
        participants: [{ user: hostUser._id, status: "focusing" }],
      });

      const mockIo = {
        in: () => ({ fetchSockets: async () => [] }),
        to: () => ({ emit: jest.fn() }),
      };

      // Start timer for this room
      startRoomTimer(mockIo, room._id.toString(), 25, "focus");
      expect(getTimerState(room._id.toString())).toBeTruthy();

      const handlers = {};
      const mockSocket = {
        currentRoomId: room._id.toString(),
        user: hostUser,
        on: (event, fn) => {
          handlers[event] = fn;
        },
        emit: jest.fn(),
        leave: jest.fn(),
      };

      registerRoomHandlers(mockIo, mockSocket);

      // User leaves the room
      await handlers["room:leave"]();

      // Verify participant removed and room status reset to "waiting"
      const updatedRoom = await FocusRoom.findById(room._id);
      expect(updatedRoom.participants.length).toBe(0);
      expect(updatedRoom.status).toBe("waiting");

      // Verify timer stopped
      expect(getTimerState(room._id.toString())).toBeNull();
    });
  });
});
