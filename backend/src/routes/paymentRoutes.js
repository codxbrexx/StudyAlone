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
  getPlans,
} = require("../controllers/razorpayController");
const { protect } = require("../middleware/authMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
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
    razorpay_order_id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
    razorpay_payment_id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
    razorpay_signature: z.string().regex(/^[a-fA-F0-9]{64}$/),
    plan: z.enum(["plus", "pro", "lifetime"]).optional(),
  })
  .strict();

// ── Routes ────────────────────────────────────────────────────────────

// Public: list plan pricing
router.get("/plans", apiLimiter, getPlans);

// Private: create a Razorpay order (rate-limited to prevent abuse)
router.post(
  "/create-order",
  protect,
  apiLimiter,
  validate({ body: createOrderSchema }),
  createOrder,
);

// Private: verify payment signature and activate subscription
router.post(
  "/verify",
  protect,
  apiLimiter,
  validate({ body: verifyPaymentSchema }),
  verifyPayment,
);

module.exports = router;
