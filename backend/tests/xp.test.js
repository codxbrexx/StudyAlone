const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const jwt = require("jsonwebtoken");
const { ALL_BADGES } = require("../src/services/badgeService");

let mongoServer;
let token;
let userId;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-long-key-for-jwt-1234";
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  const user = await User.create({
    name: "XP Test User",
    email: "xptest@example.com",
    password: "password123",
  });
  userId = user._id;
  token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("XP & Gamification Endpoints", () => {
  it("should return initial XP summary for a new user with level title and color token", async () => {
    const res = await request(app)
      .get("/api/xp/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.totalXP).toBe(0);
    expect(res.body.level).toBe(1);
    expect(res.body.levelTitle).toBe("Newcomer");
    expect(res.body.colorToken).toBe("level-newcomer");
    expect(res.body.currentStreak).toBe(1);
    expect(res.body.totalBadgesCount).toBe(ALL_BADGES.length);
    expect(res.body.equippedFrame).toBe("default");
  });

  it("should return the badge shelf with all badges annotated with rarity", async () => {
    const res = await request(app)
      .get("/api/xp/badges")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(ALL_BADGES.length);
    expect(res.body[0].unlocked).toBe(false);
    expect(res.body[0].rarity).toBeDefined();
    expect(res.body[0].category).toBeDefined();
    expect(res.body[0].progress).toBeDefined();
    expect(res.body[0].progress.target).toBeGreaterThan(0);
  });

  it("should award XP and first_focus badge when a session is completed", async () => {
    const res = await request(app)
      .post("/api/sessions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "focus",
        startTime: new Date(),
        duration: 1500,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.xpEarned).toBe(10);
    expect(res.body.totalXP).toBe(10);
    expect(res.body.newlyEarnedBadges.length).toBeGreaterThanOrEqual(1);
    const hasFirstFocus = res.body.newlyEarnedBadges.some((b) => b.id === "first_focus");
    expect(hasFirstFocus).toBe(true);
  });

  it("should activate streak shield successfully", async () => {
    const res = await request(app)
      .post("/api/xp/streak-shield")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.streakShield.active).toBe(true);
    expect(res.body.streakShield.expiresAt).toBeDefined();
  });

  it("should return the deterministic frame of the day", async () => {
    const res = await request(app)
      .get("/api/xp/frame-of-day")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.frame).toBeDefined();
    expect(res.body.frame.id).toBeDefined();
    expect(typeof res.body.isUnlocked).toBe("boolean");
  });

  it("should return all frames and user equipped frame", async () => {
    const res = await request(app)
      .get("/api/xp/frames")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.equippedFrame).toBe("default");
    expect(Array.isArray(res.body.frames)).toBe(true);
    const defaultFrame = res.body.frames.find((f) => f.id === "default");
    expect(defaultFrame.unlocked).toBe(true);
    expect(defaultFrame.isEquipped).toBe(true);
  });

  it("should equip an unlocked frame", async () => {
    const res = await request(app)
      .post("/api/xp/frame/equip")
      .set("Authorization", `Bearer ${token}`)
      .send({ frameId: "default" });

    expect(res.statusCode).toBe(200);
    expect(res.body.equippedFrame).toBe("default");
  });
});
