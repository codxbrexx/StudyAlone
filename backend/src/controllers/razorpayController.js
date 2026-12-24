const asyncHandler = require("express-async-handler");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { isObjectIdOrHexString } = require("mongoose");
const User = require("../models/User");
const logger = require("../utils/logger");
const { hasActivePaidPlan } = require("../config/entitlements");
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
    throw paymentError(503, "Payments are temporarily unavailable.", true);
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

  if (!Object.hasOwn(PLAN_CONFIG, plan)) {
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

  // Paying must never downgrade: activation replaces the current subscription.
  const PLAN_RANK = { plus: 1, pro: 2, lifetime: 3 };
  const currentPlan = req.user.subscription?.plan;
  if (
    hasActivePaidPlan(req.user) &&
    (currentPlan === "lifetime" || PLAN_RANK[plan] < PLAN_RANK[currentPlan])
  ) {
    res.status(409);
    throw new Error(`Your active ${currentPlan} plan already includes this.`);
  }

  const planDetails = PLAN_CONFIG[plan];
  const razorpay = getRazorpayInstance();

  const receipt = crypto.randomUUID();

  const order = await razorpayBreaker.execute(() =>
    razorpay.orders.create({
      amount: planDetails.amount,
      currency: planDetails.currency,
      receipt,
      notes: {
        userId: req.user._id.toString(),
        plan,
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

function paymentError(status, message, expose = false) {
  return Object.assign(new Error(message), { status, expose });
}

function signatureMatches(secret, data, signature) {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = crypto.createHmac("sha256", secret).update(data).digest();
  return crypto.timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

async function activatePayment(order, payment) {
  const { plan, userId } = order.notes;
  const now = new Date();
  const subscription = {
    plan,
    status: "active",
    provider: "razorpay",
    providerCustomerId: userId,
    providerSubId: payment.id,
    currentPeriodStart: now,
    currentPeriodEnd: plan === "lifetime" ? null : new Date(now.getTime() + 365 * 86400000),
    cancelAtPeriodEnd: false,
  };

  // Checkout and webhook delivery can race. Record fulfillment and grant access
  // in one update so a duplicate delivery cannot reset the subscription period.
  const updated = await User.findOneAndUpdate(
    {
      _id: userId,
      fulfilledRazorpayOrders: { $ne: order.id },
      "subscription.providerSubId": { $ne: payment.id },
    },
    {
      $set: { subscription },
      $addToSet: { fulfilledRazorpayOrders: order.id },
    },
    { new: true, projection: { subscription: 1 } },
  );
  if (updated) return updated.subscription;

  const user = await User.findById(userId).select("subscription");
  if (!user) throw paymentError(404, "Payment account no longer exists.");
  // Older activations only stored the payment ID on the current subscription.
  if (user.subscription?.providerSubId === payment.id) {
    await User.updateOne({ _id: userId }, { $addToSet: { fulfilledRazorpayOrders: order.id } });
  }
  return user.subscription;
}

function validateOrderPayment(order, payment, orderId) {
  const plan = order?.notes?.plan;
  const pricing = Object.hasOwn(PLAN_CONFIG, plan) && PLAN_CONFIG[plan];
  if (
    !pricing || !isObjectIdOrHexString(order.notes.userId) ||
    !payment?.id || order.id !== orderId || payment.order_id !== orderId ||
    order.amount !== pricing.amount || payment.amount !== order.amount ||
    order.currency !== pricing.currency || payment.currency !== order.currency ||
    payment.amount_refunded > 0
  ) {
    throw paymentError(400, "Payment details do not match the order.");
  }
}

const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature, plan } = req.body;
  const razorpay = getRazorpayInstance();
  if (!signatureMatches(process.env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`, signature)) {
    throw paymentError(400, "Payment verification failed. Invalid signature.");
  }

  const [order, payment] = await razorpayBreaker.execute(() =>
    Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]),
  );
  validateOrderPayment(order, payment, orderId);
  if (payment.id !== paymentId || order.notes.userId !== String(req.user._id) || (plan && plan !== order.notes.plan)) {
    throw paymentError(400, "Payment details do not match your checkout.");
  }

  if (payment.status === "authorized") {
    return res.status(202).json({ success: false, pending: true });
  }
  if (payment.status !== "captured") {
    throw paymentError(400, "Payment has not been captured.");
  }
  const subscription = await activatePayment(order, payment);
  res.json({ success: true, subscription });
});

const handleWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw paymentError(503, "Webhook service unconfigured.");
  const signature = req.get("x-razorpay-signature");
  if (!signature) throw paymentError(400, "Missing webhook signature.");
  if (!Buffer.isBuffer(req.body) || !signatureMatches(secret, req.body, signature)) {
    throw paymentError(400, "Webhook signature verification failed.");
  }

  let event;
  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch {
    throw paymentError(400, "Invalid webhook JSON.");
  }

  if (event?.event === "payment.captured" || event?.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    if (payment?.status !== "captured" || !payment.order_id) {
      return res.json({ received: true });
    }

    const order = event.payload?.order?.entity || await razorpayBreaker.execute(() =>
      getRazorpayInstance().orders.fetch(payment.order_id),
    );
    // The same gateway account can send events for orders outside StudyAlone.
    if (order.notes?.userId && order.notes?.plan) {
      validateOrderPayment(order, payment, payment.order_id);
      await activatePayment(order, payment);
    }
  }

  res.json({ received: true });
});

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
