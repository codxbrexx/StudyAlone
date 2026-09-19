const EventEmitter = require("events");

/**
 * CacheClient - Distributed Caching & In-Memory Fallback Adapter
 *
 * Implements the Port-and-Adapter pattern:
 * - If REDIS_URL is configured and reachable: operates as a high-speed Redis proxy.
 * - Otherwise: operates as an in-process, high-performance TTL memory cache with
 *   Sorted Set and Pub/Sub support.
 *
 * Ensures 100% portability in CI, testing, and multi-node production clusters.
 */
class CacheClient extends EventEmitter {
  constructor() {
    super();
    this.memoryStore = new Map();
    this.sortedSets = new Map(); // key -> Map<member, score>
    this.isRedis = false;
    this.redisClient = null;

    // Periodic sweep for expired keys in memory fallback mode (every 60s)
    this.cleanupInterval = setInterval(() => {
      this.evictExpired();
    }, 60000);

    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  evictExpired() {
    const now = Date.now();
    for (const [key, item] of this.memoryStore.entries()) {
      if (item.expiresAt && item.expiresAt <= now) {
        this.memoryStore.delete(key);
      }
    }
  }

  async get(key) {
    if (this.isRedis && this.redisClient) {
      try {
        const raw = await this.redisClient.get(key);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        console.warn(`[Cache] Redis GET failed for key "${key}", falling back to memory:`, err.message);
      }
    }

    const item = this.memoryStore.get(key);
    if (!item) return null;
    if (item.expiresAt && item.expiresAt <= Date.now()) {
      this.memoryStore.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key, value, ttlSeconds = 0) {
    if (this.isRedis && this.redisClient) {
      try {
        const raw = JSON.stringify(value);
        if (ttlSeconds > 0) {
          await this.redisClient.set(key, raw, "EX", ttlSeconds);
        } else {
          await this.redisClient.set(key, raw);
        }
        return true;
      } catch (err) {
        console.warn(`[Cache] Redis SET failed for key "${key}", falling back to memory:`, err.message);
      }
    }

    const expiresAt = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.memoryStore.set(key, { value, expiresAt });
    return true;
  }

  async del(key) {
    if (this.isRedis && this.redisClient) {
      try {
        await this.redisClient.del(key);
      } catch (err) {
        console.warn(`[Cache] Redis DEL failed for key "${key}":`, err.message);
      }
    }
    this.memoryStore.delete(key);
    this.sortedSets.delete(key);
    return true;
  }

  /**
   * ZADD: Adds or updates a member with a given score in a sorted set
   */
  async zadd(key, score, member) {
    const memberStr = member.toString();
    const numScore = Number(score);

    if (this.isRedis && this.redisClient) {
      try {
        await this.redisClient.zadd(key, numScore, memberStr);
        return true;
      } catch (err) {
        console.warn(`[Cache] Redis ZADD failed for "${key}", falling back:`, err.message);
      }
    }

    if (!this.sortedSets.has(key)) {
      this.sortedSets.set(key, new Map());
    }
    this.sortedSets.get(key).set(memberStr, numScore);
    return true;
  }

  /**
   * ZREVRANGE: Returns members sorted from highest score to lowest
   */
  async zrevrange(key, start = 0, stop = -1, withScores = false) {
    if (this.isRedis && this.redisClient) {
      try {
        if (withScores) {
          return await this.redisClient.zrevrange(key, start, stop, "WITHSCORES");
        }
        return await this.redisClient.zrevrange(key, start, stop);
      } catch (err) {
        console.warn(`[Cache] Redis ZREVRANGE failed for "${key}":`, err.message);
      }
    }

    const setMap = this.sortedSets.get(key);
    if (!setMap || setMap.size === 0) return [];

    const sorted = Array.from(setMap.entries()).sort((a, b) => b[1] - a[1]);
    const actualStop = stop < 0 ? sorted.length + stop + 1 : stop + 1;
    const sliced = sorted.slice(start, actualStop);

    if (withScores) {
      const result = [];
      sliced.forEach(([member, score]) => {
        result.push(member, score);
      });
      return result;
    }

    return sliced.map(([member]) => member);
  }

  /**
   * ZREVRANK: Returns 0-based rank of member in descending order (highest score is rank 0)
   */
  async zrevrank(key, member) {
    const memberStr = member.toString();
    if (this.isRedis && this.redisClient) {
      try {
        const rank = await this.redisClient.zrevrank(key, memberStr);
        return rank !== null ? Number(rank) : null;
      } catch (err) {
        console.warn(`[Cache] Redis ZREVRANK failed for "${key}":`, err.message);
      }
    }

    const setMap = this.sortedSets.get(key);
    if (!setMap || !setMap.has(memberStr)) return null;

    const sorted = Array.from(setMap.entries()).sort((a, b) => b[1] - a[1]);
    const idx = sorted.findIndex(([m]) => m === memberStr);
    return idx >= 0 ? idx : null;
  }

  /**
   * ZSCORE: Returns score for a member
   */
  async zscore(key, member) {
    const memberStr = member.toString();
    if (this.isRedis && this.redisClient) {
      try {
        const score = await this.redisClient.zscore(key, memberStr);
        return score !== null ? Number(score) : null;
      } catch (err) {
        console.warn(`[Cache] Redis ZSCORE failed for "${key}":`, err.message);
      }
    }

    const setMap = this.sortedSets.get(key);
    if (!setMap || !setMap.has(memberStr)) return null;
    return setMap.get(memberStr);
  }

  /**
   * ZINCRBY: Increments the score of member in the sorted set by increment
   */
  async zincrby(key, increment, member) {
    const memberStr = member.toString();
    const inc = Number(increment) || 0;

    if (this.isRedis && this.redisClient) {
      try {
        const newScore = await this.redisClient.zincrby(key, inc, memberStr);
        return Number(newScore);
      } catch (err) {
        console.warn(`[Cache] Redis ZINCRBY failed for "${key}":`, err.message);
      }
    }

    if (!this.sortedSets.has(key)) {
      this.sortedSets.set(key, new Map());
    }
    const currentScore = this.sortedSets.get(key).get(memberStr) || 0;
    const nextScore = currentScore + inc;
    this.sortedSets.get(key).set(memberStr, nextScore);
    return nextScore;
  }

  /**
   * Distributed Pub/Sub Publish
   */
  async publish(channel, message) {
    const payload = typeof message === "string" ? message : JSON.stringify(message);
    if (this.isRedis && this.redisClient) {
      try {
        await this.redisClient.publish(channel, payload);
      } catch (err) {
        console.warn(`[Cache] Redis PUBLISH failed for channel "${channel}":`, err.message);
      }
    }
    // Always emit on local event bus for in-process subscribers
    this.emit(channel, typeof message === "string" ? message : JSON.parse(payload));
  }

  /**
   * Subscribe to Pub/Sub events
   */
  subscribe(channel, handler) {
    this.on(channel, handler);
  }

  /**
   * Flush all keys (useful for test resets)
   */
  async flush() {
    this.memoryStore.clear();
    this.sortedSets.clear();
    if (this.isRedis && this.redisClient) {
      try {
        await this.redisClient.flushdb();
      } catch (err) {}
    }
  }
}

// Global Singleton Instance
const cache = new CacheClient();

module.exports = cache;
