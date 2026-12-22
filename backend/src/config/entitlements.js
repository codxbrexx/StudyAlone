/**
 * Centralized Entitlements & Quotas Matrix
 * Used by backend middleware to guard routes and by frontend to conditionally gate UX.
 */

const ENTITLEMENTS = {
  // Core functionality available to all
  "core.focus_timer": { free: true, plus: true, pro: true, lifetime: true },
  "core.tasks": { free: true, plus: true, pro: true, lifetime: true },
  "core.streaks": { free: true, plus: true, pro: true, lifetime: true },
  "core.basic_analytics": { free: true, plus: true, pro: true, lifetime: true },
  "core.public_rooms": { free: true, plus: true, pro: true, lifetime: true },
  "core.gamification": { free: true, plus: true, pro: true, lifetime: true },

  // Limits vs Unlimited
  "tasks.unlimited": { free: false, plus: true, pro: true, lifetime: true },
  "notes.unlimited": { free: false, plus: true, pro: true, lifetime: true },
  "tags.unlimited": { free: false, plus: true, pro: true, lifetime: true },
  "history.unlimited": { free: false, plus: true, pro: true, lifetime: true },
  "sounds.all": { free: false, plus: true, pro: true, lifetime: true },
  "scenes.custom": { free: false, plus: true, pro: true, lifetime: true },

  // Plus & Pro capabilities
  "analytics.advanced": { free: false, plus: true, pro: true, lifetime: true },
  "profile.plus_badge": { free: false, plus: true, pro: true, lifetime: true },
  "ads.free": { free: false, plus: true, pro: true, lifetime: true },

  // Pro & Lifetime AI Supercharged capabilities
  "ai.analytics": { free: false, plus: false, pro: true, lifetime: true },
  "ai.schedule": { free: false, plus: false, pro: true, lifetime: true },
  "ai.task_breakdown": { free: false, plus: false, pro: true, lifetime: true },
  "rooms.private_unlimited": { free: false, plus: false, pro: true, lifetime: true },
  "support.priority": { free: false, plus: false, pro: true, lifetime: true },
};

const QUOTAS = {
  free: {
    "tasks.max": 20,       // Max 20 active tasks
    "notes.max": 10,       // Max 10 notes
    "tags.max": 5,         // Max 5 custom tags
    "history.days": 30,    // 30-day study history window
    // AI calls per UTC day (chat, RAG, synthesis, plans, uploads, digests).
    "ai.daily_requests": 20,
  },
  plus: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
    "ai.daily_requests": 50,
  },
  pro: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
    "ai.daily_requests": 200,
  },
  lifetime: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
    "ai.daily_requests": 200,
  },
};

// Early Bird Promotion: Valid strictly until Dec 25, 2026.
// Users claiming or registering before this deadline receive 1 full year of free access.
const PROMO_DEADLINE = new Date("2026-12-25T23:59:59Z");

const isEarlyAccessActive = (user) => {
  if (process.env.NODE_ENV === "test") return false;
  
  // If user has an active subscription period that has not expired
  if (user?.subscription?.currentPeriodEnd && new Date(user.subscription.currentPeriodEnd) > new Date()) {
    return true;
  }

  // During active promo window before Dec 25, 2026
  return new Date() <= PROMO_DEADLINE;
};

/** A Razorpay plan that is still running; nothing else may replace it with less. */
const hasActivePaidPlan = (user) => {
  const sub = user?.subscription;
  if (sub?.provider !== "razorpay" || !["active", "trialing"].includes(sub.status)) return false;
  return sub.plan === "lifetime" || new Date(sub.currentPeriodEnd) > new Date();
};

/**
 * Check if a user possesses an entitlement
 */
function can(user, entitlementKey) {
  if (!user) return false;
  // Admins always have all capabilities
  if (user.role === "admin") return true;

  const plan = user.subscription?.plan || "free";
  let status = user.subscription?.status || "active";

  // If subscription period has ended and plan is not lifetime, treat as expired (OT-5)
  if (
    plan !== "lifetime" &&
    user.subscription?.currentPeriodEnd &&
    new Date(user.subscription.currentPeriodEnd) <= new Date()
  ) {
    status = "expired";
  }

  // If subscription is canceled/expired and not lifetime, fallback to free
  let effectivePlan =
    plan === "lifetime" || status === "active" || status === "trialing"
      ? plan
      : "free";

  // During early bird promo, elevate free users to 'plus' (not pro)
  if (effectivePlan === "free" && isEarlyAccessActive(user)) {
    effectivePlan = "plus";
  }

  const entitlement = ENTITLEMENTS[entitlementKey];
  if (!entitlement) return false;

  return !!entitlement[effectivePlan];
}

/**
 * Get quota limit for a user
 */
function getQuota(user, quotaKey) {
  if (!user) return 0;
  if (user.role === "admin") return Infinity;

  const plan = user.subscription?.plan || "free";
  let status = user.subscription?.status || "active";

  // If subscription period has ended and plan is not lifetime, treat as expired (OT-5)
  if (
    plan !== "lifetime" &&
    user.subscription?.currentPeriodEnd &&
    new Date(user.subscription.currentPeriodEnd) <= new Date()
  ) {
    status = "expired";
  }

  let effectivePlan =
    plan === "lifetime" || status === "active" || status === "trialing"
      ? plan
      : "free";

  // During early bird promo, elevate free users to 'plus' quotas
  if (effectivePlan === "free" && isEarlyAccessActive(user)) {
    effectivePlan = "plus";
  }

  const planQuotas = QUOTAS[effectivePlan] || QUOTAS.free;
  return planQuotas[quotaKey] !== undefined ? planQuotas[quotaKey] : 0;
}

module.exports = {
  ENTITLEMENTS,
  QUOTAS,
  can,
  getQuota,
  PROMO_DEADLINE,
  hasActivePaidPlan,
  isEarlyAccessActive,
};

