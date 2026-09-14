const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const Session = require("../src/models/Session");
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
    name: "Session User",
    email: "session@example.com",
    password: "password123",
  });
  userId = user._id;
  token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
});

afterEach(async () => {
  await User.deleteMany({});
  await Session.deleteMany({});
});

describe("Session Endpoints", () => {
  it("should create a focus session", async () => {
    const res = await request(app)
      .post("/api/sessions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "focus",
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString(),
        duration: 1500,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.type).toBe("focus");
    expect(res.body.duration).toBe(1500);
  });

  it("should update a session with journal fields", async () => {
    const session = await Session.create({
      user: userId,
      type: "focus",
      startTime: new Date(),
      endTime: new Date(),
      duration: 1500,
    });

    const res = await request(app)
      .patch(`/api/sessions/${session._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        reflection: "Completed chapter 3 of thermodynamics. Understood Carnot cycle deeply.",
        energyRating: 4,
        focusQuality: 5,
        milestone: true,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.reflection).toBe("Completed chapter 3 of thermodynamics. Understood Carnot cycle deeply.");
    expect(res.body.energyRating).toBe(4);
    expect(res.body.focusQuality).toBe(5);
    expect(res.body.milestone).toBe(true);
  });

  it("should reject reflection longer than 280 chars", async () => {
    const session = await Session.create({
      user: userId,
      type: "focus",
      startTime: new Date(),
      endTime: new Date(),
      duration: 1500,
    });

    const res = await request(app)
      .patch(`/api/sessions/${session._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        reflection: "a".repeat(281),
      });

    expect(res.statusCode).toBe(400);
  });

  it("should return journal entries via GET /api/sessions/journal", async () => {
    await Session.create([
      {
        user: userId,
        type: "focus",
        startTime: new Date(),
        endTime: new Date(),
        duration: 1500,
        reflection: "Focused session on algorithms.",
        energyRating: 3,
        focusQuality: 4,
      },
      {
        user: userId,
        type: "focus",
        startTime: new Date(),
        endTime: new Date(),
        duration: 1500,
        milestone: true,
      },
      {
        // No reflection, not a milestone — should NOT appear in journal
        user: userId,
        type: "focus",
        startTime: new Date(),
        endTime: new Date(),
        duration: 1500,
      },
    ]);

    const res = await request(app)
      .get("/api/sessions/journal")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.entries).toHaveLength(2);
    expect(res.body.total).toBe(2);
  });

  it("should return only milestone sessions with ?milestones=true", async () => {
    await Session.create([
      {
        user: userId,
        type: "focus",
        startTime: new Date(),
        endTime: new Date(),
        duration: 1500,
        reflection: "Just a reflection",
        milestone: false,
      },
      {
        user: userId,
        type: "focus",
        startTime: new Date(),
        endTime: new Date(),
        duration: 1500,
        milestone: true,
      },
    ]);

    const res = await request(app)
      .get("/api/sessions/journal?milestones=true")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.entries).toHaveLength(1);
    expect(res.body.entries[0].milestone).toBe(true);
  });
});
