const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const ChatMessage = require("../src/models/ChatMessage");
const jwt = require("jsonwebtoken");

describe("Friends-Only Direct Messaging API (/api/chat)", () => {
  let mongoServer;
  let user1;
  let user2;
  let stranger;
  let token1;
  let token2;
  let strangerToken;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-jwt-secret-for-chat-testing-1234";
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    // Create users
    user1 = await User.create({
      name: "Alice Scholar",
      email: "alice@example.com",
      password: "password123",
      friends: [],
    });

    user2 = await User.create({
      name: "Bob Focus",
      email: "bob@example.com",
      password: "password123",
      friends: [],
    });

    stranger = await User.create({
      name: "Eve Stranger",
      email: "eve@example.com",
      password: "password123",
      friends: [],
    });

    // Make Alice and Bob mutual friends
    user1.friends.push(user2._id);
    await user1.save();

    user2.friends.push(user1._id);
    await user2.save();

    token1 = jwt.sign({ userId: user1._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    token2 = jwt.sign({ userId: user2._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    strangerToken = jwt.sign({ userId: stranger._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should require authentication to access /api/chat/friends", async () => {
    const res = await request(app).get("/api/chat/friends");
    expect(res.status).toBe(401);
  });

  it("should return empty friends list for stranger who has zero friends", async () => {
    const res = await request(app)
      .get("/api/chat/friends")
      .set("Authorization", `Bearer ${strangerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
  });

  it("should return friend roster with Bob for Alice", async () => {
    const res = await request(app)
      .get("/api/chat/friends")
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].friendId).toBe(user2._id.toString());
    expect(res.body.data[0].name).toBe("Bob Focus");
    expect(res.body.data[0].unreadCount).toBe(0);
  });

  it("should block non-friend (Stranger) from reading messages with Alice (403 Forbidden)", async () => {
    const res = await request(app)
      .get(`/api/chat/messages/${user1._id}`)
      .set("Authorization", `Bearer ${strangerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("accepted friends");
  });

  it("should block non-friend (Stranger) from sending message to Alice (403 Forbidden)", async () => {
    const res = await request(app)
      .post(`/api/chat/messages/${user1._id}`)
      .set("Authorization", `Bearer ${strangerToken}`)
      .send({ text: "Hello stranger!" });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it("should allow Bob to send a direct message to Alice", async () => {
    const res = await request(app)
      .post(`/api/chat/messages/${user1._id}`)
      .set("Authorization", `Bearer ${token2}`)
      .send({ text: "Hey Alice, ready for our 50-minute Pomodoro study block?" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.text).toBe("Hey Alice, ready for our 50-minute Pomodoro study block?");
    expect(res.body.data.sender).toBe(user2._id.toString());
    expect(res.body.data.recipient).toBe(user1._id.toString());
    expect(res.body.data.read).toBe(false);
  });

  it("should show unread message count of 1 for Alice from Bob", async () => {
    const res = await request(app)
      .get("/api/chat/friends")
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.data[0].unreadCount).toBe(1);
    expect(res.body.data[0].lastMessage.text).toContain("50-minute Pomodoro");
  });

  it("should fetch chronological messages between Alice and Bob", async () => {
    // Alice replies to Bob
    await request(app)
      .post(`/api/chat/messages/${user2._id}`)
      .set("Authorization", `Bearer ${token1}`)
      .send({ text: "Yes! Starting timer now." });

    const res = await request(app)
      .get(`/api/chat/messages/${user2._id}`)
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data[0].text).toContain("50-minute Pomodoro");
    expect(res.body.data[1].text).toContain("Starting timer now");
  });

  it("should mark unread messages as read when Alice views the conversation", async () => {
    const res = await request(app)
      .post(`/api/chat/messages/${user2._id}/read`)
      .set("Authorization", `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.updatedCount).toBe(1);

    // Verify unread count is now 0
    const rosterRes = await request(app)
      .get("/api/chat/friends")
      .set("Authorization", `Bearer ${token1}`);

    expect(rosterRes.body.data[0].unreadCount).toBe(0);
  });
});
