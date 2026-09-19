const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const app = require("../src/app");
const cache = require("../src/infrastructure/cache/cacheClient");
const distributedPresence = require("../src/sockets/distributedPresence");
const leaderboardCacheService = require("../src/services/leaderboardCacheService");
const connectDB = require("../src/config/db");

let mongoServer;

describe("Feature 24: 1M-User Senior Scalability Architecture Tests", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }, 30000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await cache.flush();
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

      // Verify ZSCORE
      const bobScore = await cache.zscore(setKey, "user_bob");
      expect(bobScore).toBe(350);

      // Verify ZREVRANGE top 3
      const top3 = await cache.zrevrange(setKey, 0, 2);
      expect(top3).toEqual(["user_bob", "user_charlie", "user_alice"]);

      // Verify ZREVRANK (0-indexed)
      const bobRank = await cache.zrevrank(setKey, "user_bob");
      const charlieRank = await cache.zrevrank(setKey, "user_charlie");
      const aliceRank = await cache.zrevrank(setKey, "user_alice");

      expect(bobRank).toBe(0);
      expect(charlieRank).toBe(1);
      expect(aliceRank).toBe(2);
    });

    it("should atomically increment scores using ZINCRBY", async () => {
      const setKey = "test:lb:pomodoro";
      const s1 = await cache.zincrby(setKey, 25, "user_student");
      expect(s1).toBe(25);

      const s2 = await cache.zincrby(setKey, 30, "user_student");
      expect(s2).toBe(55);

      const score = await cache.zscore(setKey, "user_student");
      expect(score).toBe(55);
    });
  });

  describe("DistributedPresence Multi-Device Cluster Tracking", () => {
    it("should track multi-device connections for a single user", async () => {
      const uid = "user_device_test_1";

      await distributedPresence.userConnected(uid, "socket_web_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(1);
      expect(await distributedPresence.isOnline(uid)).toBe(true);

      // Connect from PWA
      await distributedPresence.userConnected(uid, "socket_pwa_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(2);

      // Disconnect Web, user should still be online via PWA
      await distributedPresence.userDisconnected(uid, "socket_web_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(1);
      expect(await distributedPresence.isOnline(uid)).toBe(true);

      // Disconnect PWA, user is now offline
      await distributedPresence.userDisconnected(uid, "socket_pwa_1");
      expect(distributedPresence.getSocketCount(uid)).toBe(0);
      expect(await distributedPresence.isOnline(uid)).toBe(false);
    });
  });

  describe("MongoDB Enterprise Connection Pooling Configuration", () => {
    it("should configure production-grade connection pool limits", () => {
      const opts = connectDB.MONGOOSE_OPTS;
      expect(opts).toBeDefined();
      expect(opts.maxPoolSize).toBeGreaterThanOrEqual(10);
      expect(opts.minPoolSize).toBeGreaterThanOrEqual(2);
      expect(opts.maxIdleTimeMS).toBe(30000);
      expect(opts.waitQueueTimeoutMS).toBe(5000);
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
      expect(res.body.status).toBe("ready");
      expect(res.body.checks).toBeDefined();
      expect(res.body.checks.database).toBe("healthy");
      expect(res.body.checks.cache).toBeDefined();
      expect(res.body.checks.memory).toBeDefined();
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
      expect(rankInfo).toEqual({
        rank: 1,
        rawMinutes: 50,
      });
    });
  });
});
