const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const crypto = require("crypto");
const app = require("../src/app");
const User = require("../src/models/User");

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-security-audit-key-987654";
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("Security & Hardening Test Suite", () => {
  describe("1. Security Headers", () => {
    it("should respond with strict OWASP security headers on API routes", async () => {
      const res = await request(app).get("/api/auth/me");

      expect(res.headers["x-content-type-options"]).toBe("nosniff");
      expect(res.headers["x-frame-options"]).toBe("DENY");
      expect(res.headers["x-xss-protection"]).toBe("1; mode=block");
      expect(res.headers["cross-origin-opener-policy"]).toBe("same-origin-allow-popups");
      expect(res.headers["cross-origin-resource-policy"]).toBe("cross-origin");
      expect(res.headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(res.headers["permissions-policy"]).toContain("camera=()");
      expect(res.headers["x-request-id"]).toBeDefined();
    });
  });

  describe("2. Authentication Enforcement", () => {
    it("should reject unauthenticated access to /api/tasks with 401", async () => {
      const res = await request(app).get("/api/tasks");
      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/not authorized|no token/i);
    });

    it("should reject unauthenticated access to /api/subscription/me with 401", async () => {
      const res = await request(app).get("/api/subscription/me");
      expect(res.statusCode).toBe(401);
    });

    it("should reject unauthenticated access to /api/admin/stats with 401", async () => {
      const res = await request(app).get("/api/admin/stats");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("3. Webhook Signature Security (HMAC SHA-256)", () => {
    const originalSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    beforeEach(() => {
      process.env.RAZORPAY_WEBHOOK_SECRET = "secure_test_webhook_secret_key_12345";
    });

    afterEach(() => {
      process.env.RAZORPAY_WEBHOOK_SECRET = originalSecret;
    });

    it("should reject webhook request when X-Razorpay-Signature header is missing", async () => {
      const payload = JSON.stringify({ event: "payment.captured", payload: {} });

      const res = await request(app)
        .post("/api/payments/webhook")
        .set("Content-Type", "application/json")
        .send(payload);

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/missing webhook signature/i);
    });

    it("should reject webhook request when X-Razorpay-Signature is invalid/forged", async () => {
      const payload = JSON.stringify({ event: "payment.captured", payload: {} });
      const forgedSig = crypto.randomBytes(32).toString("hex");

      const res = await request(app)
        .post("/api/payments/webhook")
        .set("Content-Type", "application/json")
        .set("x-razorpay-signature", forgedSig)
        .send(payload);

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/signature verification failed|invalid webhook signature/i);
    });

    it("should accept webhook request when X-Razorpay-Signature is valid", async () => {
      const payload = JSON.stringify({
        event: "order.paid",
        payload: {
          payment: {
            entity: {
              id: "pay_test123",
              order_id: "order_test123",
              notes: { plan: "pro" },
            },
          },
        },
      });

      const validSig = crypto
        .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
        .update(payload)
        .digest("hex");

      const res = await request(app)
        .post("/api/payments/webhook")
        .set("Content-Type", "application/json")
        .set("x-razorpay-signature", validSig)
        .send(payload);

      expect(res.statusCode).toBe(200);
      expect(res.body.received).toBe(true);
    });
  });

  describe("4. Payload Limit (DoS Mitigation)", () => {
    it("should reject JSON payloads exceeding 1MB limit with 413", async () => {
      const hugeString = "a".repeat(1.2 * 1024 * 1024);
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: hugeString });

      expect(res.statusCode).toBe(413);
    });
  });
});
