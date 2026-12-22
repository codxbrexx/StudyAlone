const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { ENTITLEMENTS, can, getQuota, PROMO_DEADLINE, hasActivePaidPlan } = require("../config/entitlements");

// @desc    Get current user subscription details
// @route   GET /api/subscription/me
// @access  Private
const getSubscriptionStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("subscription role email name");
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const sub = user.subscription || {
    plan: "free",
    status: "active",
  };

  res.status(200).json({
    subscription: sub,
    role: user.role,
    quotas: {
      tasksMax: getQuota(user, "tasks.max"),
      notesMax: getQuota(user, "notes.max"),
      tagsMax: getQuota(user, "tags.max"),
      historyDays: getQuota(user, "history.days"),
    },
  });
});

// @desc    Get resolved entitlements map for current user
// @route   GET /api/subscription/entitlements
// @access  Private
const getEntitlements = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("subscription role");
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const resolved = {};
  for (const key of Object.keys(ENTITLEMENTS)) {
    resolved[key] = can(user, key);
  }

  res.status(200).json({
    plan: user.subscription?.plan || "free",
    status: user.subscription?.status || "active",
    entitlements: resolved,
  });
});

// @desc    Upgrade or set subscription plan
// @route   POST /api/subscription/upgrade
// @access  Private
const upgradeSubscription = asyncHandler(async (req, res) => {
  const { plan } = req.body;
  const validPlans = ["free", "plus", "pro", "lifetime"];

  if (!plan || !validPlans.includes(plan)) {
    res.status(400);
    throw new Error(`Invalid plan specified. Must be one of: ${validPlans.join(", ")}`);
  }

  if (plan === "pro" || plan === "lifetime") {
    res.status(403);
    throw new Error("Complete Razorpay checkout to activate this plan.");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (hasActivePaidPlan(user)) {
    res.status(409);
    throw new Error("You already have an active paid plan. Cancel its renewal to switch when it ends.");
  }

  if (plan === "plus") {
    if (new Date() > PROMO_DEADLINE) {
      res.status(403);
      throw new Error("The free Plus offer has ended. Complete checkout to activate this plan.");
    }
    const { provider, currentPeriodEnd } = user.subscription || {};
    if (provider === "early_bird_promo" && new Date(currentPeriodEnd) > new Date()) {
      res.status(409);
      throw new Error("Your free Plus year is already active.");
    }
  }

  // Early bird promo requires verified email
  if (plan !== "free" && !user.emailVerified) {
    res.status(403);
    throw new Error("Please verify your email address to claim your free 1-Year Plus access.");
  }

  const now = new Date();
  // 1 full year from claim date
  const oneYearPeriod = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  user.subscription = {
    plan,
    status: "active",
    provider: plan === "plus" ? "early_bird_promo" : null,
    providerCustomerId: null,
    providerSubId: null,
    currentPeriodStart: now,
    currentPeriodEnd: plan === "free" ? null : oneYearPeriod,
    cancelAtPeriodEnd: false,
  };

  await user.save();

  res.status(200).json({
    message:
      plan === "free"
        ? "Switched to free plan."
        : `Successfully activated 1-Year Free Access on ${plan.toUpperCase()} plan! Active for 1 full year.`,
    subscription: user.subscription,
  });
});

// @desc    Cancel subscription renewal at period end
// @route   POST /api/subscription/cancel
// @access  Private
const cancelSubscription = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!user.subscription || user.subscription.plan === "free") {
    res.status(400);
    throw new Error("No active paid subscription to cancel.");
  }

  if (user.subscription.plan === "lifetime") {
    res.status(400);
    throw new Error("Lifetime memberships cannot be cancelled.");
  }

  user.subscription.cancelAtPeriodEnd = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Subscription will not renew after the current billing period.",
    subscription: user.subscription,
  });
});

module.exports = {
  getSubscriptionStatus,
  getEntitlements,
  upgradeSubscription,
  cancelSubscription,
};

