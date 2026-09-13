const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const User = require("../src/models/User");
const { awardXP, activateStreakShield, calculateLevel, getLevelDef } = require("../src/services/xpService");
const { ANTI_ABUSE_CONFIG } = require("../src/config/xpEvents");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("xpService Unit Tests", () => {
  it("should calculate correct levels across the 15-tier exponential curve", () => {
    expect(calculateLevel(0)).toBe(1);
    expect(calculateLevel(149)).toBe(1);
    expect(calculateLevel(150)).toBe(2);
    expect(calculateLevel(400)).toBe(3);
    expect(calculateLevel(800)).toBe(4);
    expect(calculateLevel(1400)).toBe(5);
    expect(calculateLevel(9000)).toBe(10);
    expect(getLevelDef(10).title).toBe("Vanguard");
    expect(calculateLevel(42000)).toBe(15);
    expect(getLevelDef(15).title).toBe("Prestige V");
  });

  it("should increment streak exactly once per consecutive calendar day", async () => {
    const user = await User.create({
      name: "Streak User",
      email: "streak@example.com",
      password: "password123",
      currentStreak: 1,
      longestStreak: 1,
    });

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    user.lastFocusDate = yesterday;
    await user.save();

    const result = await awardXP(user._id, 10);
    expect(result.currentStreak).toBe(2);
    expect(result.longestStreak).toBe(2);

    // Calling again on the SAME day should not increment streak
    const sameDayResult = await awardXP(user._id, 10);
    expect(sameDayResult.currentStreak).toBe(2);
    expect(sameDayResult.longestStreak).toBe(2);
  });

  it("should preserve streak using active streak shield when a day is missed", async () => {
    const user = await User.create({
      name: "Shield User",
      email: "shield@example.com",
      password: "password123",
      currentStreak: 5,
      longestStreak: 5,
    });

    // Missed 2 days ago
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    user.lastFocusDate = twoDaysAgo;

    // Active shield
    const expires = new Date();
    expires.setDate(expires.getDate() + 3);
    user.streakShield = { active: true, expiresAt: expires };
    await user.save();

    const result = await awardXP(user._id, 20);
    // Shield should be consumed (active: false)
    expect(result.user.streakShield.active).toBe(false);
    // Streak preserved and incremented for today's session: 5 + 1 = 6
    expect(result.currentStreak).toBe(6);
    expect(result.longestStreak).toBe(6);
  });

  it("should reset streak to 1 when a day is missed without active shield", async () => {
    const user = await User.create({
      name: "Unshielded User",
      email: "unshielded@example.com",
      password: "password123",
      currentStreak: 10,
      longestStreak: 10,
    });

    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    user.lastFocusDate = threeDaysAgo;
    user.streakShield = { active: false };
    await user.save();

    const result = await awardXP(user._id, 10);
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(10); // longest streak remains intact
  });

  it("should enforce the daily XP cap (500 max per calendar day)", async () => {
    const user = await User.create({
      name: "Cap User",
      email: "cap@example.com",
      password: "password123",
    });

    // Award 400 XP
    const res1 = await awardXP(user._id, 400);
    expect(res1.xpEarned).toBe(400);
    expect(res1.totalXP).toBe(400);

    // Try to award another 200 XP -> should be clamped to 100
    const res2 = await awardXP(user._id, 200);
    expect(res2.xpEarned).toBe(100);
    expect(res2.totalXP).toBe(500);

    // Try to award more on the same day -> should award 0
    const res3 = await awardXP(user._id, 50);
    expect(res3.xpEarned).toBe(0);
    expect(res3.totalXP).toBe(500);
  });

  it("should reset daily XP cap on date rollover", async () => {
    const user = await User.create({
      name: "Rollover User",
      email: "rollover@example.com",
      password: "password123",
      xp: {
        total: 500,
        weekly: 500,
        monthly: 500,
        daily: 500,
        lastDailyDate: "2026-01-01",
        level: 3,
      },
    });

    // Today is different from 2026-01-01
    const res = await awardXP(user._id, 50);
    expect(res.xpEarned).toBe(50);
    expect(res.totalXP).toBe(550);
    expect(res.user.xp.daily).toBe(50);
  });
});
