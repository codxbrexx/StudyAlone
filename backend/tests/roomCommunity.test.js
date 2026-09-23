const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const FocusRoom = require("../src/models/FocusRoom");
const RoomMessage = require("../src/models/RoomMessage");
const jwt = require("jsonwebtoken");

describe("Discord-Compatible Community Focus Room Channels & Messages", () => {
  let mongoServer;
  let hostUser;
  let memberUser;
  let hostToken;
  let memberToken;
  let testRoom;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-jwt-secret-for-community-rooms-1234";
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    hostUser = await User.create({
      name: "Room Host",
      email: "host@example.com",
      password: "password123",
      level: 10,
      streak: 14,
    });

    memberUser = await User.create({
      name: "Study Member",
      email: "member@example.com",
      password: "password123",
      level: 2,
      streak: 1,
    });

    hostToken = jwt.sign({ userId: hostUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    memberToken = jwt.sign({ userId: memberUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    testRoom = await FocusRoom.create({
      name: "Discord Study Lounge",
      slug: "discord-study-lounge",
      host: hostUser._id,
      participants: [{ user: hostUser._id }, { user: memberUser._id }],
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await RoomMessage.deleteMany({});
  });

  describe("RoomMessage Schema & Model", () => {
    it("persists a channel message with valid attributes and role", async () => {
      const msg = await RoomMessage.create({
        room: testRoom._id,
        channel: "general",
        sender: hostUser._id,
        senderName: hostUser.name,
        text: "Welcome to the study community!",
        role: "host",
      });

      expect(msg._id).toBeDefined();
      expect(msg.channel).toBe("general");
      expect(msg.role).toBe("host");
      expect(msg.pinned).toBe(false);
    });

    it("defaults channel to general and role to member", async () => {
      const msg = await RoomMessage.create({
        room: testRoom._id,
        text: "Just checking in",
      });

      expect(msg.channel).toBe("general");
      expect(msg.role).toBe("member");
    });
  });

  describe("GET /api/rooms/:id/messages", () => {
    it("returns 404 for non-existent room", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/rooms/${fakeId}/messages`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.statusCode).toBe(404);
    });

    it("retrieves messages isolated to the requested channel", async () => {
      // Seed general message
      await RoomMessage.create({
        room: testRoom._id,
        channel: "general",
        sender: memberUser._id,
        senderName: memberUser.name,
        text: "Hey everyone!",
        role: "member",
      });

      // Seed resources message
      await RoomMessage.create({
        room: testRoom._id,
        channel: "resources",
        sender: hostUser._id,
        senderName: hostUser.name,
        text: "https://example.com/cheat-sheet.pdf",
        role: "host",
      });

      // Seed pomodoro-logs message
      await RoomMessage.create({
        room: testRoom._id,
        channel: "pomodoro-logs",
        sender: null,
        senderName: "Focus Bot",
        text: "Pomodoro session complete (25m) · +15 XP",
        role: "system",
      });

      // Fetch general
      const generalRes = await request(app)
        .get(`/api/rooms/${testRoom._id}/messages?channel=general`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(generalRes.statusCode).toBe(200);
      expect(generalRes.body.length).toBe(1);
      expect(generalRes.body[0].text).toBe("Hey everyone!");

      // Fetch resources
      const resourceRes = await request(app)
        .get(`/api/rooms/${testRoom._id}/messages?channel=resources`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(resourceRes.statusCode).toBe(200);
      expect(resourceRes.body.length).toBe(1);
      expect(resourceRes.body[0].text).toContain("cheat-sheet.pdf");

      // Fetch pomodoro-logs
      const logRes = await request(app)
        .get(`/api/rooms/${testRoom._id}/messages?channel=pomodoro-logs`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(logRes.statusCode).toBe(200);
      expect(logRes.body.length).toBe(1);
      expect(logRes.body[0].text).toContain("Pomodoro session complete");
    });
  });

  describe("PATCH /api/rooms/:id/messages/:messageId/pin", () => {
    it("allows room host to pin an announcement message", async () => {
      const msg = await RoomMessage.create({
        room: testRoom._id,
        channel: "general",
        sender: hostUser._id,
        senderName: hostUser.name,
        text: "Important: Exam review session tomorrow at 6 PM UTC",
        role: "host",
      });

      const res = await request(app)
        .patch(`/api/rooms/${testRoom._id}/messages/${msg._id}/pin`)
        .set("Authorization", `Bearer ${hostToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.pinned).toBe(true);

      // Verify in DB
      const updated = await RoomMessage.findById(msg._id);
      expect(updated.pinned).toBe(true);
    });

    it("rejects non-host member from pinning messages with 403 Forbidden", async () => {
      const msg = await RoomMessage.create({
        room: testRoom._id,
        channel: "general",
        sender: memberUser._id,
        senderName: memberUser.name,
        text: "Trying to pin as non-host",
        role: "member",
      });

      const res = await request(app)
        .patch(`/api/rooms/${testRoom._id}/messages/${msg._id}/pin`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});
