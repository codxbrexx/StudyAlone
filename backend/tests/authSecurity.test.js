const mockVerifyIdToken = jest.fn();
jest.mock("google-auth-library", () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({ verifyIdToken: mockVerifyIdToken })),
}));

const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const generateToken = require("../src/utils/generateToken");
const socketAuth = require("../src/sockets/socketAuth");

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-longkey-for-jwt-1234";
  process.env.GOOGLE_CLIENT_ID = "test-client-id.apps.googleusercontent.com";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  mockVerifyIdToken.mockReset();
});

const createUser = (overrides = {}) =>
  User.create({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    ...overrides,
  });

const tokenFor = (user) => jwt.sign({ userId: String(user._id), tv: user.tokenVersion ?? 0 }, process.env.JWT_SECRET);

const googlePayload = (overrides = {}) => ({
  getPayload: () => ({
    sub: "google-sub-1",
    email: "Person@Example.com",
    email_verified: true,
    name: "Person",
    picture: "https://example.com/p.png",
    ...overrides,
  }),
});

describe("guest login cannot be used to impersonate real users", () => {
  it("ignores a guestId that belongs to a non-guest account", async () => {
    const victim = await createUser();

    const res = await request(app).post("/api/auth/guest").send({ guestId: String(victim._id) });

    expect(res.statusCode).toBe(200);
    expect(res.body._id).not.toBe(String(victim._id));
    expect(res.body.isGuest).toBe(true);
    expect(res.body.email).not.toBe(victim.email);
  });
});

describe("session revocation and account status", () => {
  it("rejects a valid JWT once the account is banned (403)", async () => {
    const user = await createUser();
    const token = tokenFor(user);
    await User.updateOne({ _id: user._id }, { status: "banned" });

    const res = await request(app).get("/api/auth/profile").set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/banned/i);
  });

  it("rejects a token whose tokenVersion was bumped", async () => {
    const user = await createUser();
    const token = tokenFor(user);
    await User.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 } });

    const res = await request(app).get("/api/auth/profile").set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(401);
  });

  it("rejects a token signed with a different algorithm", async () => {
    const user = await createUser();
    const token = jwt.sign({ userId: String(user._id), tv: 0 }, process.env.JWT_SECRET, { algorithm: "HS512" });

    const res = await request(app).get("/api/auth/profile").set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(401);
  });

  it("falls back to the bearer token when the cookie is stale", async () => {
    const user = await createUser();

    const res = await request(app)
      .get("/api/auth/profile")
      .set("Cookie", ["jwt=not-a-real-token"])
      .set("Authorization", `Bearer ${tokenFor(user)}`);

    expect(res.statusCode).toBe(200);
  });

  it("blocks a banned admin from the admin API", async () => {
    const admin = await createUser({ role: "admin", status: "banned" });

    const res = await request(app).get("/api/admin/users").set("Authorization", `Bearer ${tokenFor(admin)}`);

    expect(res.statusCode).toBe(403);
  });
});

describe("PUT /api/auth/profile credential changes", () => {
  it("requires the current password to set a new one", async () => {
    const user = await createUser();

    const res = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ password: "newpassword1" });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/current password/i);
  });

  it("rejects a wrong current password", async () => {
    const user = await createUser();

    const res = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ password: "newpassword1", currentPassword: "wrong-password1" });

    expect(res.statusCode).toBe(403);
  });

  it("changes the password, revokes old sessions and returns a fresh working token", async () => {
    const user = await createUser();
    const oldToken = tokenFor(user);

    const res = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${oldToken}`)
      .send({ password: "newpassword1", currentPassword: "password123" });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();

    const stale = await request(app).get("/api/auth/profile").set("Authorization", `Bearer ${oldToken}`);
    expect(stale.statusCode).toBe(401);

    const fresh = await request(app).get("/api/auth/profile").set("Authorization", `Bearer ${res.body.token}`);
    expect(fresh.statusCode).toBe(200);

    const login = await request(app).post("/api/auth/login").send({ email: "test@example.com", password: "newpassword1" });
    expect(login.statusCode).toBe(200);
  });

  it("lets a Google-only account (no known password) set one without a current password", async () => {
    const user = await createUser({ hasLocalPassword: false });

    const res = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ password: "brandnewpass1" });

    expect(res.statusCode).toBe(200);
  });

  it("refuses to change the email outside the OTP flow", async () => {
    const user = await createUser();

    const res = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${tokenFor(user)}`)
      .send({ email: "attacker@example.com" });

    expect(res.statusCode).toBe(400);
    expect((await User.findById(user._id)).email).toBe("test@example.com");
  });
});

describe("POST /api/auth/google", () => {
  const signIn = () => request(app).post("/api/auth/google").send({ token: "a.b.c" });

  it("creates a normalised, verified account for a valid Google token", async () => {
    mockVerifyIdToken.mockResolvedValue(googlePayload());

    const res = await signIn();

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe("person@example.com");
    expect(res.body.emailVerified).toBe(true);
    expect(mockVerifyIdToken).toHaveBeenCalledWith(
      expect.objectContaining({ audience: process.env.GOOGLE_CLIENT_ID }),
    );
    expect((await User.findOne({ email: "person@example.com" })).hasLocalPassword).toBe(false);
  });

  it("rejects a Google token whose email is not verified", async () => {
    mockVerifyIdToken.mockResolvedValue(googlePayload({ email_verified: false }));

    const res = await signIn();

    expect(res.statusCode).toBe(401);
    expect(await User.countDocuments()).toBe(0);
  });

  it("refuses to verify Google tokens when no client id is configured (no audience bypass)", async () => {
    const saved = process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_ID;
    try {
      mockVerifyIdToken.mockResolvedValue(googlePayload());
      const res = await signIn();
      expect(res.statusCode).toBe(401);
      expect(mockVerifyIdToken).not.toHaveBeenCalled();
    } finally {
      process.env.GOOGLE_CLIENT_ID = saved;
    }
  });

  it("neutralises a squatter's password when Google proves ownership of an unverified account", async () => {
    await createUser({ email: "person@example.com", password: "attackerpass1", emailVerified: false });
    mockVerifyIdToken.mockResolvedValue(googlePayload());

    const res = await signIn();
    expect(res.statusCode).toBe(200);

    const squatter = await request(app)
      .post("/api/auth/login")
      .send({ email: "person@example.com", password: "attackerpass1" });
    expect(squatter.statusCode).toBe(401);
  });

  it("does not touch the password of an already-verified account", async () => {
    await createUser({ email: "person@example.com", password: "ownerpass123", emailVerified: true });
    mockVerifyIdToken.mockResolvedValue(googlePayload());

    expect((await signIn()).statusCode).toBe(200);

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "person@example.com", password: "ownerpass123" });
    expect(login.statusCode).toBe(200);
  });

  it("refuses an account already bound to a different Google identity", async () => {
    await createUser({ email: "person@example.com", googleId: "someone-else", emailVerified: true });
    mockVerifyIdToken.mockResolvedValue(googlePayload({ sub: "google-sub-1" }));

    const res = await signIn();

    expect(res.statusCode).toBe(401);
  });

  it("refuses a banned account (403)", async () => {
    await createUser({ email: "person@example.com", status: "banned" });
    mockVerifyIdToken.mockResolvedValue(googlePayload());

    const res = await signIn();

    expect(res.statusCode).toBe(403);
  });
});

describe("session cookie hardening", () => {
  const cookieFor = (env, headers) => {
    const saved = process.env.NODE_ENV;
    process.env.NODE_ENV = env;
    try {
      const res = { cookie: jest.fn() };
      // Headers are intentionally supplied: they must have no influence.
      generateToken(res, { _id: "507f1f77bcf86cd799439011", tokenVersion: 0 }, { get: (h) => headers[h.toLowerCase()] });
      return res.cookie.mock.calls[0][2];
    } finally {
      process.env.NODE_ENV = saved;
    }
  };

  it("is Secure + SameSite=None in production even if Host/Origin claim to be localhost", () => {
    const options = cookieFor("production", { host: "localhost.attacker.example", origin: "http://localhost:5173" });
    expect(options).toMatchObject({ httpOnly: true, secure: true, sameSite: "none" });
  });

  it("fails closed when NODE_ENV is unset", () => {
    const saved = process.env.NODE_ENV;
    delete process.env.NODE_ENV;
    try {
      const res = { cookie: jest.fn() };
      generateToken(res, { _id: "507f1f77bcf86cd799439011" });
      expect(res.cookie.mock.calls[0][2]).toMatchObject({ secure: true, sameSite: "none" });
    } finally {
      process.env.NODE_ENV = saved;
    }
  });

  it("relaxes only in development", () => {
    expect(cookieFor("development", {})).toMatchObject({ secure: false, sameSite: "lax" });
  });
});

describe("socket handshake auth", () => {
  const makeSocket = (handshake = {}) => ({ id: "abcd1234", handshake: { auth: {}, headers: {}, ...handshake } });
  const run = (socket) =>
    new Promise((resolve) => {
      socketAuth(socket, (err) => resolve(err));
    });

  it("admits a valid token as the real user", async () => {
    const user = await createUser();
    const socket = makeSocket({ auth: { token: tokenFor(user) } });

    expect(await run(socket)).toBeUndefined();
    expect(String(socket.user._id)).toBe(String(user._id));
  });

  it("reads the token from the jwt cookie", async () => {
    const user = await createUser();
    const socket = makeSocket({ headers: { cookie: `theme=dark; jwt=${tokenFor(user)}` } });

    expect(await run(socket)).toBeUndefined();
    expect(String(socket.user._id)).toBe(String(user._id));
  });

  it("downgrades a missing or invalid token to a guest", async () => {
    const anon = makeSocket();
    await run(anon);
    expect(anon.user.isGuest).toBe(true);

    const bad = makeSocket({ auth: { token: "garbage" } });
    expect(await run(bad)).toBeUndefined();
    expect(bad.user.isGuest).toBe(true);
  });

  it("refuses a banned user instead of downgrading to guest", async () => {
    const user = await createUser({ status: "banned" });
    const err = await run(makeSocket({ auth: { token: tokenFor(user) } }));

    expect(err).toBeInstanceOf(Error);
    expect(err.message).toMatch(/banned/i);
  });

  it("does not honour a revoked token", async () => {
    const user = await createUser();
    const token = tokenFor(user);
    await User.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 } });
    const socket = makeSocket({ auth: { token } });

    await run(socket);
    expect(socket.user.isGuest).toBe(true);
  });
});

describe("error responses", () => {
  it("does not leak a stack trace when NODE_ENV is unset", async () => {
    const saved = process.env.NODE_ENV;
    delete process.env.NODE_ENV;
    try {
      const res = await request(app).get("/api/does-not-exist");
      expect(res.statusCode).toBe(404);
      expect(res.body.stack).toBeUndefined();
    } finally {
      process.env.NODE_ENV = saved;
    }
  });
});
