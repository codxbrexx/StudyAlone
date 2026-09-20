const EventEmitter = require("events");

/**
 * CacheClient - Distributed Caching, Sorted Sets & Pub/Sub Adapter
 *
 * Implements the Port-and-Adapter pattern:
 * - If REDIS_URL is configured and reachable: operates as a Redis proxy with
 *   real cross-node Pub/Sub (dedicated subscriber connection).
 * - Otherwise: operates as an in-process TTL memory cache with sorted-set and
 *   Pub/Sub support, so CI and local dev need zero external services.
 *
 * Fallback semantics (important):
 * Redis and the memory store are NOT interchangeable mid-flight. If Redis is
 * the active backend and a command fails, serving the memory store would return
 * data from a different, empty keyspace — silently wrong rather than merely
 * degraded. So when Redis is active, failures propagate to the caller and
 * increment `degradedOps`, which /health/ready reports. The memory store is
 * only authoritative when Redis was never connected.
 */

// Sorted sets are unbounded by nature. Temporal leaderboard keys (lb:daily:*)
// accumulate one key per period forever, so every sorted set gets a TTL.
const DEFAULT_ZSET_TTL_SECONDS = 60 * 60 * 24 * 40; // 40 days

class CacheClient extends EventEmitter {
  constructor() {
    super();
    // Node's default max of 10 listeners is far too low: every domain service
    // subscribes to its own channels on the shared singleton.
    this.setMaxListeners(0);

    this.memoryStore = new Map();
    this.sortedSets = new Map(); // key -> { members: Map<member, score>, expiresAt }
    this.isRedis = false;
    this.redisClient = null;
    this.subscriberClient = null;
    this.subscribedChannels = new Set();
    this.degradedOps = 0;
    this.lastDegradedAt = null;
    this.lastDegradedReason = null;

    // Periodic sweep for expired keys in memory fallback mode.
    this.cleanupInterval = setInterval(() => {
      this.evictExpired();
    }, 60000);

    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Records a Redis-backend failure. Callers re-throw: see the class note on
   * why we do not transparently fall back to a different keyspace.
   */
  recordDegraded(op, key, err) {
    this.degradedOps += 1;
    this.lastDegradedAt = new Date().toISOString();
    this.lastDegradedReason = `${op} ${key}: ${err.message}`;
    console.error(`[Cache] Redis ${op} failed for "${key}":`, err.message);
  }

  /** True when Redis is the authoritative backend for this process. */
  get usingRedis() {
    return Boolean(this.isRedis && this.redisClient);
  }

  evictExpired() {
    const now = Date.now();
    for (const [key, item] of this.memoryStore.entries()) {
      if (item.expiresAt && item.expiresAt <= now) {
        this.memoryStore.delete(key);
      }
    }
    for (const [key, entry] of this.sortedSets.entries()) {
      if (entry.expiresAt && entry.expiresAt <= now) {
        this.sortedSets.delete(key);
      }
    }
  }

  /** Reads a live memory sorted set, evicting it first if it has expired. */
  readMemoryZSet(key) {
    const entry = this.sortedSets.get(key);
    if (!entry) return null;
    if (entry.expiresAt && entry.expiresAt <= Date.now()) {
      this.sortedSets.delete(key);
      return null;
    }
    return entry.members;
  }

  writeMemoryZSet(key, ttlSeconds) {
    let entry = this.sortedSets.get(key);
    const expired = entry?.expiresAt && entry.expiresAt <= Date.now();
    if (!entry || expired) {
      entry = { members: new Map(), expiresAt: null };
      this.sortedSets.set(key, entry);
    }
    const ttl = ttlSeconds > 0 ? ttlSeconds : DEFAULT_ZSET_TTL_SECONDS;
    entry.expiresAt = Date.now() + ttl * 1000;
    return entry.members;
  }

  async get(key) {
    if (this.usingRedis) {
      try {
        const raw = await this.redisClient.get(key);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        this.recordDegraded("GET", key, err);
        throw err;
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
    if (this.usingRedis) {
      try {
        const raw = JSON.stringify(value);
        if (ttlSeconds > 0) {
          await this.redisClient.set(key, raw, "EX", ttlSeconds);
        } else {
          await this.redisClient.set(key, raw);
        }
        return true;
      } catch (err) {
        this.recordDegraded("SET", key, err);
        throw err;
      }
    }

    const expiresAt = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.memoryStore.set(key, { value, expiresAt });
    return true;
  }

  async del(key) {
    if (this.usingRedis) {
      try {
        await this.redisClient.del(key);
        return true;
      } catch (err) {
        this.recordDegraded("DEL", key, err);
        throw err;
      }
    }
    this.memoryStore.delete(key);
    this.sortedSets.delete(key);
    return true;
  }

  /**
   * Deletes many keys in one round trip. Used to invalidate payload caches
   * without paying N network hops per completed study session.
   */
  async delMany(keys) {
    const list = keys.filter(Boolean);
    if (list.length === 0) return true;

    if (this.usingRedis) {
      try {
        await this.redisClient.del(...list);
        return true;
      } catch (err) {
        this.recordDegraded("DEL", list.join(","), err);
        throw err;
      }
    }
    list.forEach((key) => {
      this.memoryStore.delete(key);
      this.sortedSets.delete(key);
    });
    return true;
  }

  /**
   * Sets an expiry on an existing key.
   */
  async expire(key, ttlSeconds) {
    if (ttlSeconds <= 0) return false;

    if (this.usingRedis) {
      try {
        await this.redisClient.expire(key, ttlSeconds);
        return true;
      } catch (err) {
        this.recordDegraded("EXPIRE", key, err);
        throw err;
      }
    }

    const item = this.memoryStore.get(key);
    if (item) {
      item.expiresAt = Date.now() + ttlSeconds * 1000;
      return true;
    }
    const entry = this.sortedSets.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + ttlSeconds * 1000;
      return true;
    }
    return false;
  }

  /**
   * ZADD: sets a member's score absolutely. Prefer zincrby for accumulating
   * counters — zadd on a read-modify-write cycle loses concurrent updates.
   */
  async zadd(key, score, member, ttlSeconds = DEFAULT_ZSET_TTL_SECONDS) {
    const memberStr = member.toString();
    const numScore = Number(score);
    if (!Number.isFinite(numScore)) {
      throw new TypeError(`ZADD score for "${key}" must be finite, got ${score}`);
    }

    if (this.usingRedis) {
      try {
        await this.redisClient.zadd(key, numScore, memberStr);
        if (ttlSeconds > 0) await this.redisClient.expire(key, ttlSeconds);
        return true;
      } catch (err) {
        this.recordDegraded("ZADD", key, err);
        throw err;
      }
    }

    this.writeMemoryZSet(key, ttlSeconds).set(memberStr, numScore);
    return true;
  }

  /**
   * ZADD variant applying many members in a single pipeline / round trip.
   */
  async zaddMany(key, entries, ttlSeconds = DEFAULT_ZSET_TTL_SECONDS) {
    const flat = [];
    for (const { member, score } of entries) {
      const numScore = Number(score);
      if (member === undefined || member === null || !Number.isFinite(numScore)) continue;
      flat.push(numScore, member.toString());
    }
    if (flat.length === 0) return true;

    if (this.usingRedis) {
      try {
        const pipeline = this.redisClient.pipeline();
        pipeline.zadd(key, ...flat);
        if (ttlSeconds > 0) pipeline.expire(key, ttlSeconds);
        await pipeline.exec();
        return true;
      } catch (err) {
        this.recordDegraded("ZADD", key, err);
        throw err;
      }
    }

    const members = this.writeMemoryZSet(key, ttlSeconds);
    for (let i = 0; i < flat.length; i += 2) {
      members.set(flat[i + 1], flat[i]);
    }
    return true;
  }

  /**
   * ZREVRANGE: members ordered by score descending.
   * Scores are always returned as numbers (Redis returns them as strings).
   */
  async zrevrange(key, start = 0, stop = -1, withScores = false) {
    if (this.usingRedis) {
      try {
        const raw = withScores
          ? await this.redisClient.zrevrange(key, start, stop, "WITHSCORES")
          : await this.redisClient.zrevrange(key, start, stop);
        if (!withScores) return raw;
        // Normalise Redis' string scores to numbers so callers behave
        // identically against either backend.
        return raw.map((v, i) => (i % 2 === 1 ? Number(v) : v));
      } catch (err) {
        this.recordDegraded("ZREVRANGE", key, err);
        throw err;
      }
    }

    const setMap = this.readMemoryZSet(key);
    if (!setMap || setMap.size === 0) return [];

    const sorted = this.sortMemoryZSet(setMap);
    const actualStop = stop < 0 ? sorted.length + stop + 1 : stop + 1;
    const sliced = sorted.slice(start, Math.max(actualStop, 0));

    if (withScores) {
      const result = [];
      sliced.forEach(([member, score]) => result.push(member, score));
      return result;
    }
    return sliced.map(([member]) => member);
  }

  /**
   * Sorts a memory sorted set descending by score, breaking ties
   * lexicographically by member — matching Redis' documented ordering so
   * ranks are stable and identical across backends.
   */
  sortMemoryZSet(setMap) {
    return Array.from(setMap.entries()).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
    });
  }

  /**
   * ZREVRANK: 0-based rank in descending score order (highest score = rank 0).
   */
  async zrevrank(key, member) {
    const memberStr = member.toString();
    if (this.usingRedis) {
      try {
        const rank = await this.redisClient.zrevrank(key, memberStr);
        return rank !== null && rank !== undefined ? Number(rank) : null;
      } catch (err) {
        this.recordDegraded("ZREVRANK", key, err);
        throw err;
      }
    }

    const setMap = this.readMemoryZSet(key);
    if (!setMap || !setMap.has(memberStr)) return null;
    const idx = this.sortMemoryZSet(setMap).findIndex(([m]) => m === memberStr);
    return idx >= 0 ? idx : null;
  }

  /**
   * ZSCORE: a member's score, or null when absent.
   */
  async zscore(key, member) {
    const memberStr = member.toString();
    if (this.usingRedis) {
      try {
        const score = await this.redisClient.zscore(key, memberStr);
        return score !== null && score !== undefined ? Number(score) : null;
      } catch (err) {
        this.recordDegraded("ZSCORE", key, err);
        throw err;
      }
    }

    const setMap = this.readMemoryZSet(key);
    if (!setMap || !setMap.has(memberStr)) return null;
    return setMap.get(memberStr);
  }

  /** ZCARD: member count, used to report leaderboard population. */
  async zcard(key) {
    if (this.usingRedis) {
      try {
        return Number(await this.redisClient.zcard(key)) || 0;
      } catch (err) {
        this.recordDegraded("ZCARD", key, err);
        throw err;
      }
    }
    const setMap = this.readMemoryZSet(key);
    return setMap ? setMap.size : 0;
  }

  /**
   * ZINCRBY: atomically adds `increment` to a member's score and returns the
   * new value. This is the only safe way to accumulate a counter — two
   * concurrent writers using zscore-then-zadd would lose one update.
   */
  async zincrby(key, increment, member, ttlSeconds = DEFAULT_ZSET_TTL_SECONDS) {
    const memberStr = member.toString();
    const inc = Number(increment);
    if (!Number.isFinite(inc)) {
      throw new TypeError(`ZINCRBY increment for "${key}" must be finite, got ${increment}`);
    }

    if (this.usingRedis) {
      try {
        // Pipelined so the increment and its expiry cost one round trip.
        const pipeline = this.redisClient.pipeline();
        pipeline.zincrby(key, inc, memberStr);
        if (ttlSeconds > 0) pipeline.expire(key, ttlSeconds);
        const results = await pipeline.exec();
        const [incErr, newScore] = results[0];
        if (incErr) throw incErr;
        return Number(newScore);
      } catch (err) {
        this.recordDegraded("ZINCRBY", key, err);
        throw err;
      }
    }

    // Single-threaded event loop: this read-modify-write is atomic in-process.
    const members = this.writeMemoryZSet(key, ttlSeconds);
    const nextScore = (members.get(memberStr) || 0) + inc;
    members.set(memberStr, nextScore);
    return nextScore;
  }

  /**
   * Publishes to every node in the cluster.
   *
   * When Redis is active the message goes to Redis only: our own subscriber
   * connection receives the echo and dispatches locally. Emitting locally as
   * well would deliver the message twice on the originating node.
   */
  async publish(channel, message) {
    const payload = typeof message === "string" ? message : JSON.stringify(message);

    if (this.usingRedis) {
      try {
        await this.redisClient.publish(channel, payload);
        return true;
      } catch (err) {
        this.recordDegraded("PUBLISH", channel, err);
        // A dropped presence broadcast must not fail the caller's request, but
        // we still deliver locally so this node stays self-consistent.
        this.dispatchLocal(channel, payload);
        return false;
      }
    }

    this.dispatchLocal(channel, payload);
    return true;
  }

  /**
   * Dispatches a raw payload to in-process subscribers, parsing JSON when
   * possible so handlers always receive the same shape.
   */
  dispatchLocal(channel, payload) {
    let parsed = payload;
    try {
      parsed = JSON.parse(payload);
    } catch {
      // Plain-string payload: pass through unchanged.
    }
    this.emit(channel, parsed);
  }

  /**
   * Subscribes to a channel across the cluster.
   *
   * Registers the in-process handler and, when Redis is active, subscribes the
   * dedicated subscriber connection. A Redis connection in subscribe mode
   * cannot issue normal commands, which is why it must be a second client.
   */
  subscribe(channel, handler) {
    this.on(channel, handler);
    this.ensureRedisSubscription(channel);
  }

  ensureRedisSubscription(channel) {
    if (!this.subscriberClient || this.subscribedChannels.has(channel)) return;
    this.subscribedChannels.add(channel);
    this.subscriberClient.subscribe(channel).catch((err) => {
      this.subscribedChannels.delete(channel);
      console.error(`[Cache] Redis SUBSCRIBE failed for "${channel}":`, err.message);
    });
  }

  /**
   * Called by the Redis adapter once a subscriber connection exists, to attach
   * the message pump and (re)subscribe channels registered before connect.
   */
  attachSubscriber(subscriber) {
    this.subscriberClient = subscriber;

    subscriber.on("message", (channel, payload) => {
      this.dispatchLocal(channel, payload);
    });

    // Channels registered while we were still in memory mode, plus every
    // channel re-subscribed after a reconnect.
    const pending = Array.from(this.subscribedChannels);
    this.subscribedChannels.clear();
    for (const channel of this.eventNames()) {
      if (typeof channel === "string") this.ensureRedisSubscription(channel);
    }
    pending.forEach((channel) => this.ensureRedisSubscription(channel));
  }

  /** Re-subscribes every known channel after a subscriber reconnect. */
  resubscribeAll() {
    if (!this.subscriberClient) return;
    const channels = Array.from(this.subscribedChannels);
    this.subscribedChannels.clear();
    channels.forEach((channel) => this.ensureRedisSubscription(channel));
  }

  /** Liveness check for the readiness probe. */
  async ping() {
    if (!this.usingRedis) return { ok: true, backend: "memory" };
    try {
      const started = Date.now();
      await this.redisClient.ping();
      return { ok: true, backend: "redis", latencyMs: Date.now() - started };
    } catch (err) {
      return { ok: false, backend: "redis", error: err.message };
    }
  }

  /**
   * Clears in-process state. Used by test setup.
   *
   * Never issues FLUSHDB: this singleton may point at a shared production
   * Redis, and a stray call would wipe live data. Tests run against the memory
   * backend, so clearing the local maps is sufficient.
   */
  async flush() {
    this.memoryStore.clear();
    this.sortedSets.clear();
    this.degradedOps = 0;
    this.lastDegradedAt = null;
    this.lastDegradedReason = null;
  }

  /** Releases timers and connections so the process can exit cleanly. */
  async close() {
    clearInterval(this.cleanupInterval);
    const clients = [this.redisClient, this.subscriberClient].filter(Boolean);
    this.isRedis = false;
    this.redisClient = null;
    this.subscriberClient = null;
    this.subscribedChannels.clear();
    await Promise.all(
      clients.map((client) => client.quit().catch(() => client.disconnect())),
    );
  }
}

// Global singleton instance.
const cache = new CacheClient();
cache.DEFAULT_ZSET_TTL_SECONDS = DEFAULT_ZSET_TTL_SECONDS;

module.exports = cache;
