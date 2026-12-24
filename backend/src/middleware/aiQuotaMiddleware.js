const cache = require("../infrastructure/cache/cacheClient");
const { getQuota } = require("../config/entitlements");

const QUOTA_KEY = "ai.daily_requests";
const COUNTER_TTL_SECONDS = 2 * 24 * 60 * 60; // outlives the UTC day it counts

const counterKey = (now = new Date()) => `ai:quota:${now.toISOString().slice(0, 10)}`;

function nextUtcMidnight(now = new Date()) {
  const d = new Date(now);
  d.setUTCHours(24, 0, 0, 0);
  return d;
}

/**
 * Daily per-user cap on AI work, sized by plan (config/entitlements.js).
 *
 * aiLimiter bounds bursts (10/min); this bounds the daily bill. A request is
 * counted only when it succeeds and actually reached a model: failed requests
 * and responses served from cache (controllers set res.locals.aiCached) are
 * free. Concurrent requests may overshoot by a few — acceptable for a cost cap.
 */
function aiDailyQuota(req, res, next) {
  const limit = getQuota(req.user, QUOTA_KEY);
  if (limit === Infinity) return next();

  const key = counterKey();
  const member = String(req.user._id);

  cache
    .zscore(key, member)
    .catch(() => null) // cache outage: don't block studying over a cost counter
    .then((score) => {
      const used = Number(score) || 0;
      res.setHeader("X-AI-Quota-Limit", String(limit));
      res.setHeader("X-AI-Quota-Remaining", String(Math.max(0, limit - used)));

      if (used >= limit) {
        const resetsAt = nextUtcMidnight();
        res.setHeader("Retry-After", String(Math.ceil((resetsAt - Date.now()) / 1000)));
        return res.status(429).json({
          success: false,
          code: "AI_QUOTA_EXCEEDED",
          message: `You've used all ${limit} AI requests for today. Your limit resets at midnight UTC.`,
          limit,
          used,
          resetsAt: resetsAt.toISOString(),
        });
      }

      res.on("finish", () => {
        if (res.statusCode < 400 && !res.locals.aiCached) {
          cache.zincrby(key, 1, member, COUNTER_TTL_SECONDS).catch(() => {});
        }
      });
      return next();
    })
    .catch(next);
}

module.exports = { aiDailyQuota, counterKey };
