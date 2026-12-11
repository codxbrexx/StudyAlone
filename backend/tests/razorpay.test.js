const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mockFetchOrder = jest.fn();
const mockFetchPayment = jest.fn();
jest.mock("razorpay", () => jest.fn(() => ({
  orders: { fetch: mockFetchOrder },
  payments: { fetch: mockFetchPayment },
})));

const app = require("../src/app");
const User = require("../src/models/User");

const orderId = "order_test";
const paymentId = "pay_test";
const sign = (secret, body) => crypto.createHmac("sha256", secret).update(body).digest("hex");

describe("Razorpay Payments & Subscription Entitlements", () => {
  let mongoServer;
  let verifiedUser;
  let unverifiedUser;
  let verifiedToken;
  let unverifiedToken;
  let order;
  let payment;
  const keySecret = "test_razorpay_secret_key_12345";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-long-key-for-jwt-1234";
    process.env.RAZORPAY_KEY_ID = "rzp_test_123456789";
    process.env.RAZORPAY_KEY_SECRET = keySecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret_key_12345";

    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }, 30000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});

    verifiedUser = await User.create({
      name: "Verified Learner",
      email: "verified@example.com",
      password: "password123",
      emailVerified: true,
      subscription: { plan: "free", status: "active" },
    });

    unverifiedUser = await User.create({
      name: "Unverified Learner",
      email: "unverified@example.com",
      password: "password123",
      emailVerified: false,
      subscription: { plan: "free", status: "active" },
    });

    verifiedToken = jwt.sign({ userId: verifiedUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    unverifiedToken = jwt.sign({ userId: unverifiedUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    order = {
      id: orderId,
      amount: 79900,
      currency: "INR",
      notes: { plan: "plus", userId: verifiedUser.id },
    };
    payment = { id: paymentId, order_id: orderId, status: "captured", amount: 79900, currency: "INR" };
    mockFetchOrder.mockResolvedValue(order);
    mockFetchPayment.mockResolvedValue(payment);
  });

  describe("GET /api/payments/plans", () => {
    it("should return the public list of plans with rupee calculations", async () => {
      const res = await request(app).get("/api/payments/plans");
      expect(res.status).toBe(200);
      expect(res.body.plans).toBeDefined();
      expect(res.body.plans.length).toBe(3);

      const proPlan = res.body.plans.find((p) => p.id === "pro");
      expect(proPlan).toBeDefined();
      expect(proPlan.amount).toBe(149900);
      expect(proPlan.amountInRupees).toBe(1499);
    });
  });

  describe("POST /api/payments/create-order", () => {
    it("should reject order creation if user email is not verified", async () => {
      const res = await request(app)
        .post("/api/payments/create-order")
        .set("Authorization", `Bearer ${unverifiedToken}`)
        .send({ plan: "pro" });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/verify your email/i);
    });

    it("should reject invalid plan identifiers", async () => {
      const res = await request(app)
        .post("/api/payments/create-order")
        .set("Authorization", `Bearer ${verifiedToken}`)
        .send({ plan: "mega_tier" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/payments/verify", () => {
    it("should reject payment verification if HMAC signature is invalid", async () => {
      const res = await request(app)
        .post("/api/payments/verify")
        .set("Authorization", `Bearer ${verifiedToken}`)
        .send({
          razorpay_order_id: "order_123",
          razorpay_payment_id: "pay_456",
          razorpay_signature: "0".repeat(64),
          plan: "pro",
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Invalid signature/i);
    });

    it("should activate subscription when signature is valid", async () => {
      const orderId = "order_valid789";
      const paymentId = "pay_valid012";
      mockFetchOrder.mockResolvedValue({
        id: orderId, amount: 149900, currency: "INR",
        notes: { plan: "pro", userId: verifiedUser.id },
      });
      mockFetchPayment.mockResolvedValue({
        id: paymentId, order_id: orderId, status: "captured", amount: 149900, currency: "INR",
      });
      const validSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      const res = await request(app)
        .post("/api/payments/verify")
        .set("Authorization", `Bearer ${verifiedToken}`)
        .send({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: validSignature,
          plan: "pro",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.subscription.plan).toBe("pro");
      expect(res.body.subscription.status).toBe("active");

      // Verify DB persistence
      const updatedUser = await User.findById(verifiedUser._id);
      expect(updatedUser.subscription.plan).toBe("pro");
      expect(updatedUser.subscription.providerSubId).toBe(paymentId);
    });

    it("should activate lifetime plan without expiration date", async () => {
      const orderId = "order_lifetime111";
      const paymentId = "pay_lifetime222";
      mockFetchOrder.mockResolvedValue({
        id: orderId, amount: 299900, currency: "INR",
        notes: { plan: "lifetime", userId: verifiedUser.id },
      });
      mockFetchPayment.mockResolvedValue({
        id: paymentId, order_id: orderId, status: "captured", amount: 299900, currency: "INR",
      });
      const validSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      const res = await request(app)
        .post("/api/payments/verify")
        .set("Authorization", `Bearer ${verifiedToken}`)
        .send({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: validSignature,
          plan: "lifetime",
        });

      expect(res.status).toBe(200);
      expect(res.body.subscription.plan).toBe("lifetime");
      expect(res.body.subscription.currentPeriodEnd).toBeNull();
    });
  });

  function verify(overrides = {}) {
    return request(app).post("/api/payments/verify").set("Authorization", `Bearer ${verifiedToken}`).send({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: sign(process.env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`),
      ...overrides,
    });
  }

  function webhook({ validSignature = true, event = "payment.captured" } = {}) {
    const body = JSON.stringify({
      event,
      payload: {
        payment: { entity: payment },
        ...(event === "order.paid" && { order: { entity: order } }),
      },
    }, null, 2);
    const signature = sign(process.env.RAZORPAY_WEBHOOK_SECRET, validSignature ? body : body.trim() + " ");
    return request(app).post("/api/payments/webhook")
      .set("Content-Type", "application/json")
      .set("X-Razorpay-Signature", signature)
      .send(body);
  }

  it("rejects a mismatched plan, account or amount", async () => {
    await verify({ plan: "pro" }).expect(400);
    order.notes.userId = new mongoose.Types.ObjectId().toString();
    await verify().expect(400);
    order.notes.userId = verifiedUser.id;
    payment.amount = 1;
    await verify().expect(400);
    const saved = await User.findById(verifiedUser.id);
    expect(saved.subscription.plan).toBe("free");
  });

  it("waits for capture and rejects incorrectly signed webhooks", async () => {
    payment.status = "authorized";
    const pending = await verify().expect(202);
    expect(pending.body.pending).toBe(true);
    payment.status = "captured";
    await webhook({ validSignature: false }).expect(400);
    const saved = await User.findById(verifiedUser.id);
    expect(saved.subscription.plan).toBe("free");
  });

  it("fulfills once across concurrent checkout and signed webhook delivery", async () => {
    await Promise.all([verify().expect(200), webhook().expect(200)]);
    const initial = await User.findById(verifiedUser.id).select("+fulfilledRazorpayOrders");
    expect(initial.subscription.plan).toBe("plus");
    expect(initial.fulfilledRazorpayOrders).toEqual([orderId]);

    await webhook({ event: "order.paid" }).expect(200);
    const retried = await User.findById(verifiedUser.id);
    expect(retried.subscription.currentPeriodEnd).toEqual(initial.subscription.currentPeriodEnd);
  });

  describe("POST /api/subscription/cancel", () => {
    it("should allow cancelling paid subscription at period end", async () => {
      // First upgrade to plus
      verifiedUser.subscription = {
        plan: "plus",
        status: "active",
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };
      await verifiedUser.save();

      const res = await request(app)
        .post("/api/subscription/cancel")
        .set("Authorization", `Bearer ${verifiedToken}`);

      expect(res.status).toBe(200);
      expect(res.body.subscription.cancelAtPeriodEnd).toBe(true);
    });

    it("should prevent cancelling lifetime subscriptions", async () => {
      verifiedUser.subscription = {
        plan: "lifetime",
        status: "active",
      };
      await verifiedUser.save();

      const res = await request(app)
        .post("/api/subscription/cancel")
        .set("Authorization", `Bearer ${verifiedToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Lifetime memberships cannot be cancelled/i);
    });
  });

  describe("Backend Entitlement Enforcement", () => {
    it("should return 403 UPGRADE_REQUIRED when free user accesses pro-gated route", async () => {
      const res = await request(app)
        .get("/api/ai/summary")
        .set("Authorization", `Bearer ${verifiedToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe("UPGRADE_REQUIRED");
      expect(res.body.requiredEntitlement).toBe("ai.analytics");
    });

    it("should allow access to pro-gated route once user has pro subscription", async () => {
      verifiedUser.subscription = {
        plan: "pro",
        status: "active",
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };
      await verifiedUser.save();

      const res = await request(app)
        .get("/api/ai/summary")
        .set("Authorization", `Bearer ${verifiedToken}`);

      // Even if AI controller returns sample/empty stats, it does not return 403 UPGRADE_REQUIRED
      expect(res.status).not.toBe(403);
    });
  });
});
