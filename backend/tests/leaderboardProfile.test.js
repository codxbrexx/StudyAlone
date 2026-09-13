const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const Session = require("../src/models/Session");
const jwt = require("jsonwebtoken");

describe("Leaderboard Profile & Streak Endpoints", () => {
  let mongoServer;
  let user1;
  let user2;
  let token1;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-long-key-for-jwt-1234";
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    user1 = await User.create({
      name: "Streak Master",
      email: "streak@example.com",
      password: "password123",
      currentStreak: 5,
      longestStreak: 12,
      xp: { total: 1500, weekly: 300, monthly: 1200, level: 3 },
      equippedFrame: "neon_pulse",
    });

    user2 = await User.create({
      name: "Focus Champion",
      email: "focus@example.com",
      password: "password123",
      currentStreak: 3,
      longestStreak: 7,
      xp: { total: 800, weekly: 150, monthly: 600, level: 2 },
    });

    // Add a completed focus session for user1
    await Session.create({
      user: user1._id,
      type: "focus",
      startTime: new Date(),
      endTime: new Date(Date.now() + 25 * 60 * 1000),
      duration: 25 * 60,
      completed: true,
    });

    token1 = jwt.sign({ userId: user1._id }, process.env.JWT_SECRET || "default_jwt_secret_dev_only", {
      expiresIn: "1h",
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should fetch user1 profile with accurate streak, stats, and equipped frame", async () => {
    const res = await request(app)
      .get(`/api/leaderboard/profile/${user1._id}`)
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Streak Master");
    expect(res.body.data.stats.currentStreak).toBe(5);
    expect(res.body.data.stats.bestStreak).toBe(12);
    expect(res.body.data.stats.pomodorosCompleted).toBe(1);
    expect(res.body.data.equippedFrame).toBe("neon_pulse");
  });

  it("should fetch 'me' profile using authenticated user", async () => {
    const res = await request(app)
      .get("/api/leaderboard/profile/me")
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Streak Master");
    expect(res.body.data.stats.currentStreak).toBe(5);
  });

  it("should toggle friend status between users", async () => {
    const res = await request(app)
      .post(`/api/leaderboard/friend/${user2._id}`)
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isFriend).toBe(true);

    // Toggle again should remove friend
    const res2 = await request(app)
      .post(`/api/leaderboard/friend/${user2._id}`)
      .set("Authorization", `Bearer ${token1}`);

    expect(res2.status).toBe(200);
    expect(res2.body.data.isFriend).toBe(false);
  });
});
