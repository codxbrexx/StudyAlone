const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const jwt = require("jsonwebtoken");

let mongoServer;
let token;
let userId;

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-longkey-for-jwt-1234";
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
    name: "Subscription Test User",
    email: "subtest@example.com",
    password: "password123",
    emailVerified: true,
  });
  userId = user._id;
  token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("Subscription & Entitlement Endpoints", () => {
  it("should return default free subscription and limits for a new user", async () => {
    const res = await request(app)
      .get("/api/subscription/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.subscription.plan).toBe("free");
    expect(res.body.quotas.tasksMax).toBe(20);
    expect(res.body.quotas.historyDays).toBe(30);
  });

  it("should resolve entitlements for free tier correctly", async () => {
    const res = await request(app)
      .get("/api/subscription/entitlements")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.plan).toBe("free");
    expect(res.body.entitlements["core.focus_timer"]).toBe(true);
    expect(res.body.entitlements["ai.schedule"]).toBe(false);
    expect(res.body.entitlements["tasks.unlimited"]).toBe(false);
  });

  it("should upgrade plan to pro and update entitlements", async () => {
    const upgradeRes = await request(app)
      .post("/api/subscription/upgrade")
      .set("Authorization", `Bearer ${token}`)
      .send({ plan: "pro" });

    expect(upgradeRes.statusCode).toBe(200);
    expect(upgradeRes.body.subscription.plan).toBe("pro");

    const entRes = await request(app)
      .get("/api/subscription/entitlements")
      .set("Authorization", `Bearer ${token}`);

    expect(entRes.statusCode).toBe(200);
    expect(entRes.body.plan).toBe("pro");
    expect(entRes.body.entitlements["ai.schedule"]).toBe(true);
    expect(entRes.body.entitlements["tasks.unlimited"]).toBe(true);
  });

  it("should treat expired subscription as free in entitlements", async () => {
    // User with pro plan but currentPeriodEnd in the past
    await User.findByIdAndUpdate(userId, {
      subscription: {
        plan: "pro",
        status: "active",
        currentPeriodEnd: new Date(Date.now() - 3600 * 1000), // 1 hour ago
      },
    });

    const entRes = await request(app)
      .get("/api/subscription/entitlements")
      .set("Authorization", `Bearer ${token}`);

    expect(entRes.statusCode).toBe(200);
    expect(entRes.body.entitlements["ai.schedule"]).toBe(false);
    expect(entRes.body.entitlements["tasks.unlimited"]).toBe(false);
  });

  it("should downgrade expired subscriptions via sweepExpiredSubscriptions", async () => {
    const cronRoutes = require("../src/routes/cronRoutes");

    // Set user as pro with expired date
    await User.findByIdAndUpdate(userId, {
      subscription: {
        plan: "pro",
        status: "active",
        currentPeriodEnd: new Date(Date.now() - 24 * 3600 * 1000),
      },
    });

    const count = await cronRoutes.sweepExpiredSubscriptions();
    expect(count).toBe(1);

    const updatedUser = await User.findById(userId);
    expect(updatedUser.subscription.plan).toBe("free");
    expect(updatedUser.subscription.status).toBe("expired");
  });
});


