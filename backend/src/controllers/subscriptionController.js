const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { ENTITLEMENTS, QUOTAS, can, getQuota } = require("../config/entitlements");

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

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const now = new Date();
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  user.subscription = {
    plan,
    status: "active",
    provider: "direct",
    providerCustomerId: `cust_${user._id}`,
    providerSubId: `sub_${Date.now()}`,
    currentPeriodStart: now,
    currentPeriodEnd: plan === "lifetime" ? null : nextMonth,
    cancelAtPeriodEnd: false,
  };

  await user.save();

  res.status(200).json({
    message: `Successfully upgraded to ${plan.toUpperCase()} plan!`,
    subscription: user.subscription,
  });
});

module.exports = {
  getSubscriptionStatus,
  getEntitlements,
  upgradeSubscription,
};

