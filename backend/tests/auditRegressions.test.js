const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const { ensurePayloadObject } = require("../src/sockets");
const registerRoomHandlers = require("../src/sockets/roomManager");
const FocusRoom = require("../src/models/FocusRoom");
const RoomMessage = require("../src/models/RoomMessage");
const Session = require("../src/models/Session");
const Task = require("../src/models/Task");
const User = require("../src/models/User");

let mongoServer;
let alice;
let bob;

const as = (user) => {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
  const call = (method) => (url) =>
    request(app)[method](`/api${url}`).set("Authorization", `Bearer ${token}`);
  return { get: call("get"), post: call("post"), put: call("put"), patch: call("patch"), delete: call("delete") };
};

const makeUser = (name, extra = {}) =>
  User.create({ name, email: `${name.toLowerCase()}@example.com`, password: "password123", ...extra });

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-audit-regressions-1234";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  alice = await makeUser("Alice", { points: 10 });
  bob = await makeUser("Bob", { points: 10 });
});

afterEach(async () => {
  await Promise.all([User, Task, Session, FocusRoom, RoomMessage].map((M) => M.deleteMany({})));
});

describe("socket payloads", () => {
  it.each([
    ["missing", ["room:join"]],
    ["null", ["room:join", null]],
    ["string", ["room:join", "x"]],
  ])("replaces a %s payload with an object", (_name, packet) => {
    ensurePayloadObject(packet, () => {});
    expect(packet).toEqual(["room:join", {}]);
  });

  it("keeps an ack callback last", () => {
    const ack = () => {};
    const packet = ["room:join", ack];
    ensurePayloadObject(packet, () => {});
    expect(packet).toEqual(["room:join", {}, ack]);
  });
});

describe("private rooms", () => {
  const joinAs = async (user, payload) => {
    const handlers = {};
    const emitted = [];
    const socket = {
      user,
      join: () => {},
      leave: () => {},
      emit: (event) => emitted.push(event),
      on: (event, handler) => (handlers[event] = handler),
    };
    const io = { to: () => ({ emit: () => {} }), in: () => ({ fetchSockets: async () => [] }) };
    registerRoomHandlers(io, socket);
    await handlers["room:join"](payload);
    return emitted;
  };

  it("needs the invite code to join over the socket", async () => {
    const room = await FocusRoom.create({
      name: "Secret", slug: "secret", host: alice._id, visibility: "private", inviteCode: "CODE1",
    });

    expect(await joinAs(bob, { roomId: room._id.toString() })).toContain("error");
    expect((await FocusRoom.findById(room._id)).participants).toHaveLength(0);

    expect(await joinAs(bob, { roomId: room._id.toString(), code: "CODE1" })).not.toContain("error");
    expect((await FocusRoom.findById(room._id)).participants).toHaveLength(1);
  });

  it("returns the newest messages in reading order", async () => {
    const room = await FocusRoom.create({ name: "Open", slug: "open", host: alice._id });
    for (const text of ["one", "two", "three"]) {
      await RoomMessage.create({ room: room._id, sender: alice._id, senderName: "Alice", text });
    }
    const res = await as(bob).get("/rooms/open/messages?limit=2");
    expect(res.body.map((m) => m.text)).toEqual(["two", "three"]);
  });
});

describe("gifts", () => {
  it("charges the server's price, not the client's", async () => {
    const res = await as(alice)
      .post("/leaderboard/gift")
      .send({ receiverId: bob._id, giftId: "goal_set", cost: -100 });
    expect(res.statusCode).toBe(200);
    expect((await User.findById(alice._id)).points).toBe(7);
    expect((await User.findById(bob._id)).giftsCount).toBe(1);
  });

  it("cannot be overspent by parallel sends", async () => {
    await User.updateOne({ _id: alice._id }, { points: 3 });
    const send = () => as(alice).post("/leaderboard/gift").send({ receiverId: bob._id, giftId: "success" });
    const codes = (await Promise.all([send(), send()])).map((r) => r.statusCode);
    expect(codes.filter((c) => c === 200)).toHaveLength(1);
    expect((await User.findById(alice._id)).points).toBe(0);
  });

  it("does not charge for an unknown recipient or gift", async () => {
    await as(alice).post("/leaderboard/gift").send({ receiverId: new mongoose.Types.ObjectId() });
    await as(alice).post("/leaderboard/gift").send({ receiverId: bob._id, giftId: "constructor" });
    expect((await User.findById(alice._id)).points).toBe(10);
  });
});

describe("friends", () => {
  const friendsOf = async (user) => (await User.findById(user._id)).friends.map(String);

  it("adds by friend code without ever removing, and toggles by id", async () => {
    const code = `DS-${bob._id.toString().slice(-6).toUpperCase()}`;
    await as(alice).post(`/leaderboard/friend/${code}`);
    await as(alice).post(`/leaderboard/friend/${code}`);
    expect(await friendsOf(alice)).toEqual([bob._id.toString()]);
    await as(alice).post(`/leaderboard/friend/${bob._id}`);
    expect(await friendsOf(alice)).toEqual([]);
  });

  it("rejects yourself and unknown users", async () => {
    await as(alice).post(`/leaderboard/friend/${alice._id}`);
    await as(alice).post(`/leaderboard/friend/${new mongoose.Types.ObjectId()}`);
    expect(await friendsOf(alice)).toEqual([]);
  });
});

describe("sessions", () => {
  const body = (extra) => ({
    type: "focus",
    startTime: new Date().toISOString(),
    endTime: new Date().toISOString(),
    duration: 1500,
    ...extra,
  });

  it("does not attach another user's task", async () => {
    const task = await Task.create({ user: bob._id, title: "Bob's private task" });
    const res = await as(alice).post("/sessions").send(body({ task: task._id }));
    expect(res.statusCode).toBe(201);
    expect((await Session.findOne({ user: alice._id })).task).toBeUndefined();
  });

  it("awards no XP for a session under a minute", async () => {
    await as(alice).post("/sessions").send(body({ duration: 5 }));
    expect((await User.findById(alice._id)).xp?.total || 0).toBe(0);
  });

  it("treats journal search text literally", async () => {
    const res = await as(alice).get(`/sessions/journal?search=${encodeURIComponent("(")}`);
    expect(res.statusCode).toBe(200);
  });
});

describe("tasks", () => {
  it("clears a deadline sent as null", async () => {
    const task = await Task.create({ user: alice._id, title: "T", deadline: new Date() });
    const res = await as(alice).put(`/tasks/${task._id}`).send({ deadline: null });
    expect(res.statusCode).toBe(200);
    expect((await Task.findById(task._id)).deadline).toBeNull();
  });

  it("answers 403, not 401, for someone else's task", async () => {
    const task = await Task.create({ user: bob._id, title: "T" });
    expect((await as(alice).delete(`/tasks/${task._id}`)).statusCode).toBe(403);
  });
});

describe("subscriptions", () => {
  it("does not let the free or promo plan replace an active paid plan", async () => {
    await User.updateOne(
      { _id: alice._id },
      { emailVerified: true, subscription: { plan: "lifetime", status: "active", provider: "razorpay" } },
    );
    for (const plan of ["free", "plus"]) {
      expect((await as(alice).post("/subscription/upgrade").send({ plan })).statusCode).toBe(409);
    }
    expect((await User.findById(alice._id)).subscription.plan).toBe("lifetime");
  });
});

describe("account", () => {
  it("does not verify the current email with a code sent to a new address", async () => {
    await User.updateOne(
      { _id: alice._id },
      {
        emailOTP: await bcrypt.hash("123456", 4),
        emailOTPExpires: new Date(Date.now() + 60000),
        newEmail: "new@example.com",
      },
    );
    const res = await as(alice).put("/auth/otp/verify-email").send({ otp: "123456" });
    expect(res.statusCode).toBe(400);
    expect((await User.findById(alice._id)).emailVerified).toBeFalsy();
  });

  it.each(["/auth/profile", "/gdpr/delete"])("DELETE %s removes the user's data only", async (url) => {
    await Task.create([{ user: alice._id, title: "A" }, { user: bob._id, title: "B" }]);
    await User.updateOne({ _id: bob._id }, { friends: [alice._id] });
    await FocusRoom.create({ name: "Hers", slug: "hers", host: alice._id, participants: [{ user: alice._id }] });

    expect((await as(alice).delete(url)).statusCode).toBe(200);
    expect(await User.exists({ _id: alice._id })).toBeNull();
    expect(await Task.countDocuments()).toBe(1);
    expect((await User.findById(bob._id)).friends).toHaveLength(0);
    const room = await FocusRoom.findOne({ slug: "hers" });
    expect([room.status, room.participants.length]).toEqual(["closed", 0]);
  });
});

describe("spotify", () => {
  it("rejects a callback whose state belongs to another user", async () => {
    const state = crypto
      .createHmac("sha256", process.env.JWT_SECRET)
      .update(`spotify:${bob._id}`)
      .digest("hex");
    const res = await as(alice).post("/spotify/callback").send({ code: "abc", state });
    expect(res.statusCode).toBe(400);
  });

  it("reports a missing connection without a 401", async () => {
    const res = await as(alice).get("/spotify/player");
    expect([res.statusCode, res.body.connected]).toEqual([200, false]);
  });
});
