const cache = require("./cacheClient");

/**
 * Initializes Redis connection if REDIS_URL or REDIS_HOST is configured.
 * Safely falls back to CacheClient in-memory engine if Redis is unavailable or unconfigured.
 */
async function initRedis() {
  const redisUrl = process.env.REDIS_URL || process.env.REDIS_TLS_URL;

  if (!redisUrl && !process.env.REDIS_HOST) {
    console.log("[Cache] No REDIS_URL configured — running in high-performance in-memory cache mode");
    return cache;
  }

  try {
    let Redis;
    try {
      Redis = require("ioredis");
    } catch {
      console.log("[Cache] ioredis package not installed — continuing with in-memory adapter");
      return cache;
    }

    const client = new Redis(redisUrl || {
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 5) {
          console.warn("[Cache] Redis max retries reached, falling back to memory");
          return null;
        }
        return Math.min(times * 100, 2000);
      },
    });

    client.on("connect", () => {
      console.log("[Cache] Redis cluster connected successfully");
      cache.isRedis = true;
      cache.redisClient = client;
    });

    client.on("error", (err) => {
      console.warn("[Cache] Redis error, operating on in-memory fallback:", err.message);
      cache.isRedis = false;
    });

    return cache;
  } catch (err) {
    console.warn("[Cache] Failed to initialize Redis, using memory store:", err.message);
    return cache;
  }
}

module.exports = {
  initRedis,
  cache,
};
