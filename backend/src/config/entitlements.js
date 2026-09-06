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
  },
  plus: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
  },
  pro: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
  },
  lifetime: {
    "tasks.max": Infinity,
    "notes.max": Infinity,
    "tags.max": Infinity,
    "history.days": Infinity,
  },
};

/**
 * Check if a user possesses an entitlement
 */
function can(user, entitlementKey) {
  if (!user) return false;
  // Admins always have all capabilities
  if (user.role === "admin") return true;

  const plan = user.subscription?.plan || "free";
  const status = user.subscription?.status || "active";

  // If subscription is canceled/expired and not lifetime, fallback to free
  const effectivePlan =
    plan === "lifetime" || status === "active" || status === "trialing"
      ? plan
      : "free";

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
  const status = user.subscription?.status || "active";

  const effectivePlan =
    plan === "lifetime" || status === "active" || status === "trialing"
      ? plan
      : "free";

  const planQuotas = QUOTAS[effectivePlan] || QUOTAS.free;
  return planQuotas[quotaKey] !== undefined ? planQuotas[quotaKey] : 0;
}

module.exports = {
  ENTITLEMENTS,
  QUOTAS,
  can,
  getQuota,
};

