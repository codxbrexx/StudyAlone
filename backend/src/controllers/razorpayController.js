/**
 * StudyAlone - Razorpay Payment Gateway Controller
 * Production-ready implementation with:
 *   - Order creation (amount in paise)
 *   - HMAC-SHA256 payment signature verification
 *   - Idempotent webhook handler (X-Razorpay-Signature verified)
 *   - Secure subscription activation after successful payment
 */

const asyncHandler = require("express-async-handler");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/User");
const logger = require("../utils/logger");
const { getBreaker } = require("../infrastructure/resilience/circuitBreaker");

// Payments get the same protection as Gemini: a slow or degraded Razorpay
// endpoint must not pin down the request thread pool. Unlike an AI study
// sheet there is no safe cached fallback for "create an order" — an open
// circuit here correctly surfaces as "try again shortly" rather than a hang.
const razorpayBreaker = getBreaker("razorpay", {
  timeoutMs: 5000,
  failureThreshold: 0.5,
  windowSize: 10,
  resetTimeoutMs: 30000,
});

// ─────────────────────────────────────────────────────────────────────
// Razorpay SDK instance (singleton)
// ─────────────────────────────────────────────────────────────────────
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in environment variables."
    );
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

// ─────────────────────────────────────────────────────────────────────
// Plan configuration (amounts in paise: 1 INR = 100 paise)
// ─────────────────────────────────────────────────────────────────────
const PLAN_CONFIG = {
  plus: {
    amount: 79900,         // ₹799 / year
    currency: "INR",
    description: "StudyAlone Plus: 1 Year",
  },
  pro: {
    amount: 149900,        // ₹1499 / year
    currency: "INR",
    description: "StudyAlone Pro: 1 Year",
  },
  lifetime: {
    amount: 299900,        // ₹2999 one-time
    currency: "INR",
    description: "StudyAlone Lifetime Access",
  },
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Create a Razorpay order
// @route   POST /api/payments/create-order
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const createOrder = asyncHandler(async (req, res) => {
  const { plan } = req.body;

  if (!plan || !PLAN_CONFIG[plan]) {
    res.status(400);
    throw new Error(
      `Invalid plan. Must be one of: ${Object.keys(PLAN_CONFIG).join(", ")}.`
    );
  }

  // Security & Compliance: Ensure user email is verified before accepting payment
  if (!req.user.emailVerified) {
    res.status(403);
    throw new Error("Please verify your email address before upgrading to a paid plan.");
  }

  const planDetails = PLAN_CONFIG[plan];
  const razorpay = getRazorpayInstance();

  // Idempotency: include userId + plan in receipt so duplicate orders are traceable
  const receipt = `rcpt_${req.user._id}_${plan}_${Date.now()}`.slice(0, 40);

  const order = await razorpayBreaker.execute(() =>
    razorpay.orders.create({
      amount: planDetails.amount,
      currency: planDetails.currency,
      receipt,
      notes: {
        userId: req.user._id.toString(),
        plan,
        userEmail: req.user.email,
      },
    }),
  );

  logger.info("Razorpay order created", {
    orderId: order.id,
    userId: req.user._id,
    plan,
    amount: planDetails.amount,
  });

  res.status(201).json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    plan,
    description: planDetails.description,
    prefill: {
      name: req.user.name,
      email: req.user.email,
    },
  });
});

// ─────────────────────────────────────────────────────────────────────
// @desc    Verify payment signature and activate subscription
// @route   POST /api/payments/verify
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    plan,
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !plan) {
    res.status(400);
    throw new Error("Missing required payment verification fields.");
  }

  if (!PLAN_CONFIG[plan]) {
    res.status(400);
    throw new Error("Invalid plan specified.");
  }

  // ── HMAC-SHA256 signature verification ─────────────────────────────
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    res.status(500);
    throw new Error("Server payment configuration error.");
  }

  const generatedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(generatedSignature, "utf8");
  const sigBuf = Buffer.from(razorpay_signature, "utf8");

  if (
    expectedBuf.length !== sigBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, sigBuf)
  ) {
    logger.warn("Razorpay payment signature mismatch", {
      userId: req.user._id,
      orderId: razorpay_order_id,
    });
    res.status(400);
    throw new Error("Payment verification failed. Invalid signature.");
  }

  // ── Activate subscription in DB ─────────────────────────────────────
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  const now = new Date();
  const isLifetime = plan === "lifetime";

  user.subscription = {
    plan,
    status: "active",
    provider: "razorpay",
    providerCustomerId: req.user._id.toString(),
    providerSubId: razorpay_payment_id,
    currentPeriodStart: now,
    currentPeriodEnd: isLifetime
      ? null
      : new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
    cancelAtPeriodEnd: false,
  };

  await user.save();

  logger.info("Subscription activated via Razorpay", {
    userId: user._id,
    plan,
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
  });

  res.status(200).json({
    success: true,
    message: `${plan.charAt(0).toUpperCase() + plan.slice(1)} plan activated successfully! 🎉`,
    subscription: user.subscription,
  });
});

// ─────────────────────────────────────────────────────────────────────
// @desc    Razorpay webhook handler (server-to-server event delivery)
// @route   POST /api/payments/webhook
// @access  Public (verified by X-Razorpay-Signature header)
//
// IMPORTANT: This route must use express.raw() body parser (NOT json()),
// because the raw body bytes are used for HMAC verification.
// See app.js for the /api/payments/webhook body-parser override.
// ─────────────────────────────────────────────────────────────────────
const handleWebhook = asyncHandler(async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    // Skipping signature verification lets anyone forge a "payment captured"
    // event, so it is only tolerated in an explicit development/test env.
    if (!["development", "test"].includes(process.env.NODE_ENV)) {
      logger.error("RAZORPAY_WEBHOOK_SECRET is not configured");
      res.status(500);
      throw new Error("Webhook service unconfigured.");
    }
    logger.warn("RAZORPAY_WEBHOOK_SECRET not configured - skipping signature check");
  } else {
    const signature = req.headers["x-razorpay-signature"];
    if (!signature) {
      res.status(400);
      throw new Error("Missing webhook signature.");
    }

    // Use raw body buffer for signature verification
    const rawBody = req.rawBody || req.body;
    const bodyString =
      typeof rawBody === "string"
        ? rawBody
        : Buffer.isBuffer(rawBody)
        ? rawBody.toString("utf-8")
        : JSON.stringify(rawBody);

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(bodyString)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf-8");
    const sigBuf = Buffer.from(signature, "utf-8");

    if (
      expectedBuf.length !== sigBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, sigBuf)
    ) {
      logger.warn("Razorpay webhook signature mismatch");
      res.status(400);
      throw new Error("Webhook signature verification failed.");
    }
  }

  // Parse body if needed
  const event =
    typeof req.body === "string" ? JSON.parse(req.body) : req.body;

  const eventType = event?.event;
  logger.info("Razorpay webhook received", { event: eventType });

  // ── Handle payment.captured / order.paid (Razorpay auto-capture) ───
  if (eventType === "payment.captured" || eventType === "order.paid") {
    const payment = event?.payload?.payment?.entity || event?.payload?.order?.entity;
    const notes = payment?.notes || {};
    const userId = notes.userId;
    const plan = notes.plan;

    if (userId && plan && PLAN_CONFIG[plan]) {
      try {
        const user = await User.findById(userId);
        if (user) {
          const now = new Date();
          const isLifetime = plan === "lifetime";
          user.subscription = {
            plan,
            status: "active",
            provider: "razorpay",
            providerCustomerId: userId,
            providerSubId: payment.id,
            currentPeriodStart: now,
            currentPeriodEnd: isLifetime
              ? null
              : new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
            cancelAtPeriodEnd: false,
          };
          await user.save();
          logger.info("Subscription activated via webhook", { userId, plan, paymentId: payment.id });
        }
      } catch (err) {
        logger.error("Webhook subscription activation failed", { error: err.message });
      }
    }
  }

  // ── Handle payment.failed ────────────────────────────────────────────
  if (eventType === "payment.failed") {
    const payment = event?.payload?.payment?.entity;
    logger.warn("Payment failed via webhook", {
      paymentId: payment?.id,
      reason: payment?.error_description,
    });
  }

  // Always respond 200 to Razorpay to acknowledge receipt
  res.status(200).json({ received: true });
});

// ─────────────────────────────────────────────────────────────────────
// @desc    Get available plans and pricing
// @route   GET /api/payments/plans
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const getPlans = asyncHandler(async (_req, res) => {
  const plans = Object.entries(PLAN_CONFIG).map(([key, val]) => ({
    id: key,
    name: `StudyAlone ${key.charAt(0).toUpperCase() + key.slice(1)}`,
    amount: val.amount,
    amountInRupees: val.amount / 100,
    currency: val.currency,
    description: val.description,
    period: key === "lifetime" ? "one-time" : "yearly",
  }));

  res.status(200).json({ plans });
});

module.exports = {
  createOrder,
  verifyPayment,
  handleWebhook,
  getPlans,
};
