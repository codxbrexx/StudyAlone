const { ipKeyGenerator, rateLimit } = require("express-rate-limit");
const cache = require("../infrastructure/cache/cacheClient");

// Fail closed: only an explicit development/test NODE_ENV gets relaxed limits.
const isProduction = !["development", "test"].includes(process.env.NODE_ENV);

/**
 * Rate limiting across a horizontally scaled cluster.
 *
 * express-rate-limit defaults to an in-process MemoryStore, which counts per
 * Node process. Behind a load balancer with N nodes the effective limit becomes
 * N x the configured value, and a client that reconnects to a different node
 * gets a fresh budget. A shared Redis store is what makes the documented limits
 * actually true.
 *
 * When Redis is absent the MemoryStore is used deliberately: single-node dev and
 * CI need no external service, and the limit is correct for one process.
 */
function buildStore(prefix) {
  if (!cache.usingRedis) return undefined; // MemoryStore

  let RedisStore;
  try {
    const mod = require("rate-limit-redis");
    RedisStore = mod.default || mod.RedisStore || mod;
  } catch {
    console.warn(
      "[RateLimit] 'rate-limit-redis' is not installed; limits are per-process " +
        "and will be multiplied by your node count.",
    );
    return undefined;
  }

  return new RedisStore({
    prefix: `rl:${prefix}:`,
    // rate-limit-redis issues raw commands through whatever client it is given.
    sendCommand: (...args) => cache.redisClient.call(...args),
  });
}

/**
 * Builds a limiter lazily, on the first request it handles.
 *
 * Construction must be deferred: this module is required while the app is being
 * assembled, which is before initRedis() resolves. Building the store eagerly
 * would always observe `usingRedis === false` and permanently pin every limiter
 * to the per-process MemoryStore — the exact bug the Redis store exists to fix.
 */
function lazyLimiter(prefix, config) {
  let limiter = null;

  return function rateLimitMiddleware(req, res, next) {
    if (!limiter) {
      // Lazy creation is intentional (see above), so silence the "created in request handler" check.
      limiter = rateLimit({
        ...config,
        store: buildStore(prefix),
        validate: { creationStack: false },
      });
      console.log(
        `[RateLimit] "${prefix}" limiter initialised (store: ${
          cache.usingRedis ? "redis" : "memory"
        }, limit: ${config.limit}/${config.windowMs / 1000}s)`,
      );
    }
    return limiter(req, res, next);
  };
}

/**
 * Identifies the caller. Prefers the authenticated user id so a shared campus
 * or office NAT does not exhaust one IP budget for everyone behind it.
 * ipKeyGenerator normalises IPv6 so a client cannot rotate through a /64 to
 * mint unlimited keys.
 */
function userOrIpKey(req) {
  return req.user?._id?.toString() || ipKeyGenerator(req.ip);
}

const standard = {
  standardHeaders: true,
  legacyHeaders: false,
  // Health probes must never be throttled: a rate-limited /health makes an
  // orchestrator kill a healthy container.
  skip: (req) => req.path === "/health" || req.path === "/health/ready",
};

/**
 * Login / Google sign-in: 20 *failed* attempts / 15 min per IP.
 *
 * Only failures count (skipSuccessfulRequests). Counting successes as well meant
 * the 11th legitimate sign-in from a shared campus/office NAT was refused while
 * a patient attacker was never slowed by it. Keyed by IP because the caller is
 * unauthenticated by definition.
 */
const authLimiter = lazyLimiter("auth", {
  ...standard,
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 20 : 1000,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: {
    message: "Too many failed authentication attempts. Please try again in 15 minutes.",
  },
});

/**
 * Failed logins / 15 min per *account*. The per-IP limit above does nothing
 * against a botnet guessing one victim's password from many addresses; keying
 * on the target email does.
 */
const loginAccountLimiter = lazyLimiter("login-account", {
  ...standard,
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 10 : 1000,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    return email ? `acct:${email.slice(0, 254)}` : ipKeyGenerator(req.ip);
  },
  message: {
    message: "Too many failed attempts for this account. Please try again in 15 minutes.",
  },
});

/**
 * Account creation (register + guest): 20 / hour per IP. Every request counts,
 * since each one writes a row and register sends an email.
 */
const signupLimiter = lazyLimiter("signup", {
  ...standard,
  windowMs: 60 * 60 * 1000,
  limit: isProduction ? 20 : 1000,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: {
    message: "Too many accounts created from this network. Please try again later.",
  },
});

/** General API: 120 requests / min. */
const apiLimiter = lazyLimiter("api", {
  ...standard,
  windowMs: 60 * 1000,
  limit: isProduction ? 120 : 1000,
  keyGenerator: userOrIpKey,
  message: {
    message: "Too many API requests. Please slow down and try again shortly.",
  },
});

/**
 * AI endpoints: 10 requests / min per user.
 * Far stricter than the general limiter because each call costs real money and
 * several seconds of upstream latency.
 */
const aiLimiter = lazyLimiter("ai", {
  ...standard,
  windowMs: 60 * 1000,
  limit: isProduction ? 10 : 1000,
  keyGenerator: userOrIpKey,
  message: {
    message:
      "AI request limit reached (10 per minute). Please wait a moment before generating again.",
  },
});

/**
 * OTP: 5 requests / 15 min. Deliberately tighter than auth because each send
 * costs an email and is a spam vector.
 */
const otpLimiter = lazyLimiter("otp", {
  ...standard,
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 5 : 1000,
  keyGenerator: userOrIpKey,
  message: {
    message: "Too many OTP requests. Please try again in 15 minutes.",
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  loginAccountLimiter,
  signupLimiter,
  aiLimiter,
  otpLimiter,
};
