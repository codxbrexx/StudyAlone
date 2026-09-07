/**
 * StudyAlone — Payment Routes (Razorpay)
 *
 * Routes:
 *   GET  /api/payments/plans          — Public: list plans & pricing
 *   POST /api/payments/create-order   — Private: create Razorpay order
 *   POST /api/payments/verify         — Private: verify payment + activate subscription
 *   POST /api/payments/webhook        — Public (Razorpay server): event webhook
 */

const express = require("express");
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  handleWebhook,
  getPlans,
} = require("../controllers/razorpayController");
const { protect } = require("../middleware/authMiddleware");
const { apiLimiter, authLimiter } = require("../middleware/rateLimitMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { z } = require("zod");

// ── Validation schemas ────────────────────────────────────────────────
const createOrderSchema = z
  .object({
    plan: z.enum(["plus", "pro", "lifetime"]),
  })
  .strict();

const verifyPaymentSchema = z
  .object({
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
    plan: z.enum(["plus", "pro", "lifetime"]),
  })
  .strict();

// ── Routes ────────────────────────────────────────────────────────────

// Public: list plan pricing
router.get("/plans", apiLimiter, getPlans);

// Private: create a Razorpay order (rate-limited to prevent abuse)
router.post(
  "/create-order",
  protect,
  authLimiter,
  validate({ body: createOrderSchema }),
  createOrder,
);

// Private: verify payment signature and activate subscription
router.post(
  "/verify",
  protect,
  authLimiter,
  validate({ body: verifyPaymentSchema }),
  verifyPayment,
);

// Public: Razorpay webhook (server-to-server, verified by HMAC signature)
// NOTE: Must be registered in app.js BEFORE json() middleware for this path
// so that req.rawBody is available for signature verification.
router.post("/webhook", handleWebhook);

module.exports = router;
