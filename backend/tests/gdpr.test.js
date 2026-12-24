const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const User = require("../src/models/User");
const Task = require("../src/models/Task");
const Session = require("../src/models/Session");
const Feedback = require("../src/models/Feedback");
const Note = require("../src/models/Note");

let mongoServer;
const tokenFor = (user) =>
  jwt.sign({ userId: user._id, tv: user.tokenVersion ?? 0 }, process.env.JWT_SECRET, { expiresIn: "1h" });

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-longkey-for-jwt-1234";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Promise.all([User, Task, Session, Feedback, Note].map((m) => m.deleteMany({})));
});

async function seed(email) {
  const user = await User.create({ name: email, email, password: "password123" });
  await Task.create({ user: user._id, title: "t" });
  await Session.create({ user: user._id, type: "focus", startTime: new Date(), duration: 60 });
  await Feedback.create({ user: user._id, email, message: "hello", category: "other" });
  await Note.create({ userId: user._id, title: "n", content: "c" });
  return user;
}

describe("GDPR routes", () => {
  it("exports the user's own data and nobody else's", async () => {
    const me = await seed("me@example.com");
    await seed("other@example.com");

    const res = await request(app).get("/api/gdpr/export").set("Authorization", `Bearer ${tokenFor(me)}`);

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.sessions).toHaveLength(1);
    expect(res.body.feedback).toHaveLength(1);
    expect(res.body.notes).toHaveLength(1);
  });

  it("deletes the account and every record it owns, leaving other users intact", async () => {
    const me = await seed("me@example.com");
    const other = await seed("other@example.com");

    const res = await request(app).delete("/api/gdpr/delete").set("Authorization", `Bearer ${tokenFor(me)}`);
    expect(res.status).toBe(200);

    expect(await User.findById(me._id)).toBeNull();
    expect(await Task.countDocuments({ user: me._id })).toBe(0);
    expect(await Session.countDocuments({ user: me._id })).toBe(0);
    expect(await Feedback.countDocuments({ user: me._id })).toBe(0);
    expect(await Note.countDocuments({ userId: me._id })).toBe(0);

    expect(await User.findById(other._id)).not.toBeNull();
    expect(await Task.countDocuments({ user: other._id })).toBe(1);
    expect(await Note.countDocuments({ userId: other._id })).toBe(1);
  });
});
