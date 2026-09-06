const { can, getQuota } = require("../config/entitlements");

/**
 * Middleware to require a specific subscription entitlement
 */
function requireEntitlement(entitlementKey) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: "AUTHENTICATION_REQUIRED",
        message: "You must be signed in to access this feature.",
      });
    }

    if (!can(req.user, entitlementKey)) {
      const userPlan = req.user.subscription?.plan || "free";
      return res.status(403).json({
        error: "ENTITLEMENT_REQUIRED",
        message: `This feature is not available on your current (${userPlan}) plan. Please upgrade to unlock it.`,
        requiredFeature: entitlementKey,
        currentPlan: userPlan,
      });
    }

    next();
  };
}

/**
 * Middleware to check quota limits before creating resources
 */
function requireQuota(quotaKey, getCurrentUsageFn) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: "AUTHENTICATION_REQUIRED",
        message: "You must be signed in to perform this action.",
      });
    }

    const limit = getQuota(req.user, quotaKey);
    if (limit === Infinity) {
      return next();
    }

    try {
      const current = await getCurrentUsageFn(req.user._id);
      if (current >= limit) {
        const userPlan = req.user.subscription?.plan || "free";
        return res.status(403).json({
          error: "QUOTA_EXCEEDED",
          message: `You have reached the maximum quota of ${limit} for ${quotaKey} on your ${userPlan} plan. Upgrade to unlock unlimited access.`,
          quotaKey,
          limit,
          current,
          currentPlan: userPlan,
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  requireEntitlement,
  requireQuota,
};

