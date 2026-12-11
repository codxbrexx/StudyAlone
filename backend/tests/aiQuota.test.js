const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const User = require("../src/models/User");
const AiInsight = require("../src/models/AiInsight");
const Document = require("../src/models/Document");
const DocumentChunk = require("../src/models/DocumentChunk");
const cache = require("../src/infrastructure/cache/cacheClient");
const { counterKey } = require("../src/middleware/aiQuotaMiddleware");

let mongoServer;

const tokenFor = (user) => jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
const usedToday = async (user) => Number(await cache.zscore(counterKey(), String(user._id))) || 0;
const setUsed = (user, n) => cache.zadd(counterKey(), n, String(user._id));

async function makeUser(overrides = {}) {
  return User.create({
    name: "Quota User",
    email: `q${Math.random().toString(36).slice(2)}@example.com`,
    password: "password123",
    ...overrides,
  });
}
const pro = { subscription: { plan: "pro", status: "active", provider: "razorpay" } };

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
  await Promise.all([User, AiInsight, Document, DocumentChunk].map((m) => m.deleteMany({})));
  await cache.del(counterKey());
});

describe("AI daily quota", () => {
  it("counts a successful AI request and reports the remaining allowance", async () => {
    const user = await makeUser(pro);
    const res = await request(app)
      .post("/api/ai/chat")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ message: "How do I revise optics?" });

    expect(res.status).toBe(200);
    expect(res.headers["x-ai-quota-limit"]).toBe("200");
    expect(await usedToday(user)).toBe(1);
  });

  it("blocks with 429 once the plan's daily limit is used", async () => {
    const user = await makeUser(pro);
    await setUsed(user, 200);

    const res = await request(app)
      .post("/api/ai/chat")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ message: "one more?" });

    expect(res.status).toBe(429);
    expect(res.body.code).toBe("AI_QUOTA_EXCEEDED");
    expect(res.headers["retry-after"]).toBeDefined();
  });

  it("applies the smaller free-plan limit", async () => {
    const user = await makeUser();
    await setUsed(user, 20);
    const res = await request(app).get("/api/ai/insights").set("Authorization", `Bearer ${tokenFor(user)}`);
    expect(res.status).toBe(429);
  });

  it("does not count rejected requests", async () => {
    const user = await makeUser(pro);
    const res = await request(app)
      .post("/api/ai/chat")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ message: "" });
    expect(res.status).toBe(400);
    expect(await usedToday(user)).toBe(0);
  });

  it("does not count responses served from cache", async () => {
    const user = await makeUser();
    const auth = { Authorization: `Bearer ${tokenFor(user)}` };

    expect((await request(app).get("/api/ai/weekly-digest").set(auth)).status).toBe(200);
    expect(await usedToday(user)).toBe(1);

    const again = await request(app).get("/api/ai/weekly-digest").set(auth);
    expect(again.status).toBe(200);
    expect(again.body.headline).toBeDefined();
    expect(await usedToday(user)).toBe(1);
  });

  it("does not limit admins", async () => {
    const admin = await makeUser({ role: "admin" });
    await setUsed(admin, 10000);
    const res = await request(app).get("/api/ai/insights").set("Authorization", `Bearer ${tokenFor(admin)}`);
    expect(res.status).toBe(200);
  });
});

describe("DELETE /api/ai/documents/:id", () => {
  async function seedDoc(owner) {
    const doc = await Document.create({ user: owner._id, title: "Notes", filename: "notes.pdf", size: 10 });
    await DocumentChunk.create({ document: doc._id, user: owner._id, chunkIndex: 0, content: "entropy", embedding: [0.1] });
    return doc;
  }

  it("deletes the owner's document and its chunks", async () => {
    const owner = await makeUser();
    const doc = await seedDoc(owner);

    const res = await request(app).delete(`/api/ai/documents/${doc._id}`).set("Authorization", `Bearer ${tokenFor(owner)}`);

    expect(res.status).toBe(200);
    expect(await Document.countDocuments()).toBe(0);
    expect(await DocumentChunk.countDocuments()).toBe(0);
  });

  it("returns 404 for someone else's document and leaves it intact", async () => {
    const owner = await makeUser();
    const intruder = await makeUser();
    const doc = await seedDoc(owner);

    const res = await request(app).delete(`/api/ai/documents/${doc._id}`).set("Authorization", `Bearer ${tokenFor(intruder)}`);

    expect(res.status).toBe(404);
    expect(await Document.countDocuments()).toBe(1);
    expect(await DocumentChunk.countDocuments()).toBe(1);
  });

  it("returns 404 for a malformed id", async () => {
    const owner = await makeUser();
    const res = await request(app).delete("/api/ai/documents/not-an-id").set("Authorization", `Bearer ${tokenFor(owner)}`);
    expect(res.status).toBe(404);
  });
});

describe("POST /api/ai/chat/stream", () => {
  const parseSse = (body) =>
    body
      .split("\n\n")
      .filter(Boolean)
      .map((block) => {
        const event = (block.match(/^event: (.+)$/m) || [])[1] || "message";
        const data = JSON.parse((block.match(/^data: (.+)$/m) || [])[1] || "{}");
        return { event, data };
      });

  it("streams the reply as SSE deltas followed by a done event, and counts one AI request", async () => {
    const user = await makeUser(pro);
    const res = await request(app)
      .post("/api/ai/chat/stream")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ message: "How do I revise optics?", history: [{ role: "assistant", text: "Hi!" }] })
      .buffer(true)
      .parse((r, cb) => {
        let body = "";
        r.on("data", (c) => (body += c));
        r.on("end", () => cb(null, body));
      });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/event-stream/);
    const events = parseSse(res.body);
    const text = events.filter((e) => e.event === "message").map((e) => e.data.delta).join("");
    expect(text).toMatch(/Mock AI Response/);
    expect(events[events.length - 1].event).toBe("done");
    expect(await usedToday(user)).toBe(1);
  });

  it("applies the same validation as /chat", async () => {
    const user = await makeUser(pro);
    const res = await request(app)
      .post("/api/ai/chat/stream")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ message: "hi", history: [{ role: "system", text: "x" }] });
    expect(res.status).toBe(400);
  });
});
