const { can, getQuota } = require("../config/entitlements");

/**
 * Middleware factory requiring a specific entitlement key.
 * Returns 403 with UPGRADE_REQUIRED error code if user lacks entitlement.
 */
const requireEntitlement = (entitlementKey) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return res.json({
        success: false,
        message: "Not authorized, no user session found",
      });
    }

    if (!can(req.user, entitlementKey)) {
      return res.status(403).json({
        success: false,
        code: "UPGRADE_REQUIRED",
        message: `This feature requires an upgraded subscription (${entitlementKey}).`,
        requiredEntitlement: entitlementKey,
        currentPlan: req.user.subscription?.plan || "free",
      });
    }

    next();
  };
};

/**
 * Middleware to check quota limits before creating resources
 */
function requireQuota(quotaKey, getCurrentUsageFn) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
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
          success: false,
          code: "QUOTA_EXCEEDED",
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

