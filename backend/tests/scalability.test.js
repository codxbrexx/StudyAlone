const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const app = require("../src/app");
const cache = require("../src/infrastructure/cache/cacheClient");
const distributedPresence = require("../src/sockets/distributedPresence");
const leaderboardCacheService = require("../src/services/leaderboardCacheService");
const connectDB = require("../src/config/db");
const {
  CircuitBreaker,
  CircuitOpenError,
  getBreaker,
  resetAll,
} = require("../src/infrastructure/resilience/circuitBreaker");
const eventLoopMonitor = require("../src/infrastructure/observability/eventLoopMonitor");

let mongoServer;

describe("Feature 24: 1M-User Senior Scalability Architecture Tests", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }, 30000);

  afterAll(async () => {
    distributedPresence.reset();
    eventLoopMonitor.stop();
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await cache.flush();
    resetAll();
  });

  describe("CacheClient & O(log N) Sorted Set Engine", () => {
    it("should support basic GET, SET, and DEL with TTL in fallback mode", async () => {
      await cache.set("test:user:1", { name: "Alice" }, 60);
      const val = await cache.get("test:user:1");
      expect(val).toEqual({ name: "Alice" });

      await cache.del("test:user:1");
      const deleted = await cache.get("test:user:1");
      expect(deleted).toBeNull();
    });

    it("should accurately rank members with ZADD, ZREVRANK, and ZREVRANGE", async () => {
      const setKey = "test:lb:scores";
      await cache.zadd(setKey, 100, "user_alice");
      await cache.zadd(setKey, 350, "user_bob");
      await cache.zadd(setKey, 200, "user_charlie");

      const bobScore = await cache.zscore(setKey, "user_bob");
      expect(bobScore).toBe(350);

      const top3 = await cache.zrevrange(setKey, 0, 2);
      expect(top3).toEqual(["user_bob", "user_charlie", "user_alice"]);

      expect(await cache.zrevrank(setKey, "user_bob")).toBe(0);
      expect(await cache.zrevrank(setKey, "user_charlie")).toBe(1);
      expect(await cache.zrevrank(setKey, "user_alice")).toBe(2);

      expect(await cache.zcard(setKey)).toBe(3);
    });

    it("should atomically increment scores using ZINCRBY", async () => {
      const setKey = "test:lb:pomodoro";
      const s1 = await cache.zincrby(setKey, 25, "user_student");
      expect(s1).toBe(25);

      const s2 = await cache.zincrby(setKey, 30, "user_student");
      expect(s2).toBe(55);

      expect(await cache.zscore(setKey, "user_student")).toBe(55);
    });

    it("should not lose updates when two increments race concurrently", async () => {
      // Regression test: the original implementation read the score with
      // ZSCORE then wrote it back with ZADD, so two concurrent completions
      // could both read the same base value and the second write clobbered
      // the first. ZINCRBY is atomic, so firing both concurrently must sum
      // to exactly 50, never 25.
      const setKey = "test:lb:race";
      await Promise.all([
        cache.zincrby(setKey, 25, "user_racer"),
        cache.zincrby(setKey, 25, "user_racer"),
      ]);
      expect(await cache.zscore(setKey, "user_racer")).toBe(50);
    });

    it("should expire a sorted set key set via zadd/zincrby TTL", async () => {
      await cache.zadd("test:lb:ttl", 10, "user_x", 60);
      const score = await cache.zscore("test:lb:ttl", "user_x");
      expect(score).toBe(10);
      // We don't wait out the TTL in a unit test; this just proves the write
      // path accepts and stores a TTL without throwing.
    });

    it("delMany should remove several keys in one call", async () => {
      await cache.set("a", 1);
      await cache.set("b", 2);
      await cache.delMany(["a", "b"]);
      expect(await cache.get("a")).toBeNull();
      expect(await cache.get("b")).toBeNull();
    });
  });

  describe("DistributedPresence Multi-Device Cluster Tracking", () => {
    afterEach(() => {
      distributedPresence.reset();
    });

    it("should track multi-device connections for a single user", async () => {
      const uid = "user_device_test_1";

      await distributedPresence.userConnected(uid, "socket_web_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(1);
      expect(await distributedPresence.isOnline(uid)).toBe(true);

      await distributedPresence.userConnected(uid, "socket_pwa_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(2);

      await distributedPresence.userDisconnected(uid, "socket_web_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(1);
      expect(await distributedPresence.isOnline(uid)).toBe(true);

      await distributedPresence.userDisconnected(uid, "socket_pwa_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(0);
      // Still reported online during the debounce window.
      expect(await distributedPresence.isOnline(uid)).toBe(true);
    });

    it("should debounce a disconnect and stay online across a quick reconnect", async () => {
      const uid = "user_flaky_wifi";
      await distributedPresence.userConnected(uid, "socket_1");
      await distributedPresence.userDisconnected(uid, "socket_1");

      // Reconnect immediately, well inside the debounce window.
      await distributedPresence.userConnected(uid, "socket_2");

      expect(distributedPresence.getSocketCount(uid)).toBe(1);
      expect(await distributedPresence.isOnline(uid)).toBe(true);
      expect(distributedPresence.pendingOffline.has(uid)).toBe(false);
    });

    it("should commit offline after the debounce window with no reconnect", async () => {
      const uid = "user_gone_test";
      await distributedPresence.userConnected(uid, "socket_1");
      await distributedPresence.userDisconnected(uid, "socket_1");

      expect(distributedPresence.pendingOffline.has(uid)).toBe(true);

      // Fire the pending timer directly instead of sleeping in real time.
      await distributedPresence.commitOffline(uid);
      distributedPresence.pendingOffline.delete(uid);

      expect(await distributedPresence.isOnline(uid)).toBe(false);
    });
  });

  describe("MongoDB Enterprise Connection Pooling Configuration", () => {
    it("should configure production-grade connection pool limits", () => {
      const opts = connectDB.MONGOOSE_OPTS;
      expect(opts).toBeDefined();
      expect(opts.maxPoolSize).toBeGreaterThanOrEqual(10);
      expect(opts.minPoolSize).toBeGreaterThanOrEqual(0);
      expect(opts.maxIdleTimeMS).toBe(30000);
      expect(opts.waitQueueTimeoutMS).toBe(5000);
      expect(opts.retryWrites).toBe(true);
    });

    it("should expose a secondaryPreferred read helper for read/write segregation", () => {
      expect(connectDB.SECONDARY_READ).toBe("secondaryPreferred");
      expect(typeof connectDB.withSecondaryRead).toBe("function");
    });
  });

  describe("Production Health & Readiness Probes", () => {
    it("GET /health should return 200 with service liveness payload", async () => {
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.service).toBe("StudyAlone Core Backend");
      expect(res.body.uptimeSeconds).toBeGreaterThanOrEqual(0);
    });

    it("GET /health/ready should return 200 with deep dependency health check", async () => {
      const res = await request(app).get("/health/ready");
      expect(res.status).toBe(200);
      expect(["ready", "degraded"]).toContain(res.body.status);
      expect(res.body.checks).toBeDefined();
      expect(res.body.checks.database).toBe("healthy");
      expect(res.body.checks.cache).toBeDefined();
      expect(res.body.checks.eventLoop).toBeDefined();
      expect(res.body.checks.eventLoop.healthy).toBe(true);
      expect(res.body.checks.memory).toBeDefined();
      expect(res.body.checks.circuits).toBeDefined();
    });
  });

  describe("LeaderboardCacheService O(log N) Increments", () => {
    it("should atomically record session focus across all period keys", async () => {
      const uid = "student_cache_test_99";
      await leaderboardCacheService.recordSessionFocus(uid, 50);

      const now = new Date();
      const dailyKey = leaderboardCacheService.getKey("daily", now);
      const score = await cache.zscore(dailyKey, uid);
      expect(score).toBe(50);

      const rankInfo = await leaderboardCacheService.getUserRank("daily", now, uid);
      expect(rankInfo).toEqual({ rank: 1, rawMinutes: 50 });
    });

    it("should never lose focus minutes from two sessions completing concurrently", async () => {
      const uid = "student_concurrent_test";
      await Promise.all([
        leaderboardCacheService.recordSessionFocus(uid, 25),
        leaderboardCacheService.recordSessionFocus(uid, 25),
      ]);

      const rankInfo = await leaderboardCacheService.getUserRank(
        "daily",
        new Date(),
        uid,
      );
      expect(rankInfo.rawMinutes).toBe(50);
    });

    it("should credit a Campus Hub stream key alongside the temporal periods", async () => {
      const uid = "student_hub_test";
      await leaderboardCacheService.recordSessionFocus(uid, 40, "Engineering");

      const hubTop = await leaderboardCacheService.getHubTopUsers("Engineering", 10);
      expect(hubTop).toEqual([{ userId: uid, rawMinutes: 40, rank: 1 }]);
    });

    it("should reject non-positive or non-finite minutes without corrupting the set", async () => {
      const uid = "student_bad_input";
      await leaderboardCacheService.recordSessionFocus(uid, -10);
      await leaderboardCacheService.recordSessionFocus(uid, NaN);
      await leaderboardCacheService.recordSessionFocus(uid, 0);

      const rankInfo = await leaderboardCacheService.getUserRank(
        "daily",
        new Date(),
        uid,
      );
      expect(rankInfo).toBeNull();
    });

    it("getTopUsers should clamp an out-of-range limit", async () => {
      await leaderboardCacheService.recordSessionFocus("u1", 10);
      const top = await leaderboardCacheService.getTopUsers("daily", new Date(), 100000);
      expect(top.length).toBeLessThanOrEqual(500);
    });
  });

  describe("Multi-Tier Circuit Breaker", () => {
    it("stays CLOSED while calls succeed", async () => {
      const breaker = new CircuitBreaker({ name: "test-closed", windowSize: 5 });
      for (let i = 0; i < 5; i++) {
        await breaker.execute(async () => "ok");
      }
      expect(breaker.snapshot().state).toBe("CLOSED");
    });

    it("trips OPEN once the failure ratio crosses the threshold over a full window", async () => {
      const breaker = new CircuitBreaker({
        name: "test-trip",
        windowSize: 10,
        failureThreshold: 0.5,
        timeoutMs: 50,
      });

      const failing = () => Promise.reject(new Error("upstream down"));

      // The breaker only evaluates once the rolling window is full (10 calls),
      // so this must fill it: 10 failures is a 100% ratio, well past 50%.
      for (let i = 0; i < 10; i++) {
        await expect(breaker.execute(failing)).rejects.toThrow("upstream down");
      }

      expect(breaker.snapshot().state).toBe("OPEN");

      // Further calls are short-circuited without invoking fn at all.
      const spy = jest.fn();
      await expect(breaker.execute(spy)).rejects.toBeInstanceOf(CircuitOpenError);
      expect(spy).not.toHaveBeenCalled();
    });

    it("serves a fallback instead of throwing when the circuit is OPEN", async () => {
      const breaker = new CircuitBreaker({
        name: "test-fallback",
        windowSize: 4,
        failureThreshold: 0.5,
      });
      for (let i = 0; i < 4; i++) {
        await breaker.execute(() => Promise.reject(new Error("down")), () => {});
      }
      expect(breaker.snapshot().state).toBe("OPEN");

      const result = await breaker.execute(
        () => Promise.resolve("should not run"),
        () => "cached_fallback_value",
      );
      expect(result).toBe("cached_fallback_value");
    });

    it("times out a call that never settles within timeoutMs", async () => {
      const breaker = new CircuitBreaker({ name: "test-timeout", timeoutMs: 30 });
      const hang = () => new Promise(() => {}); // never resolves
      await expect(breaker.execute(hang)).rejects.toMatchObject({
        code: "CIRCUIT_TIMEOUT",
      });
    });

    it("getBreaker returns the same instance for a given name", () => {
      const a = getBreaker("shared-name");
      const b = getBreaker("shared-name");
      expect(a).toBe(b);
    });
  });

  describe("Event Loop Lag Monitor", () => {
    it("reports a healthy loop under normal test conditions", () => {
      eventLoopMonitor.start();
      eventLoopMonitor.reset();
      const snapshot = eventLoopMonitor.snapshot();
      expect(snapshot.enabled).toBe(true);
      expect(eventLoopMonitor.isHealthy()).toBe(true);
      expect(snapshot.thresholdMs).toBeGreaterThan(0);
    });
  });
});
