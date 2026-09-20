const cache = require("../infrastructure/cache/cacheClient");

/**
 * LeaderboardCacheService
 *
 * O(log N) sorted-set leaderboard engine, replacing MongoDB $group/$sort
 * aggregations that scan the whole session collection per request.
 *
 * Key layout:
 *   lb:daily:YYYY-MM-DD
 *   lb:weekly:YYYY-Www     (ISO-8601 week)
 *   lb:monthly:YYYY-MM
 *   lb:global
 *   lb:hub:<streamId>      (Campus Study Hubs)
 *   payload:<key>:<limit>  (memoized top-N response)
 */

// Every temporal key gets a TTL. Without one, `lb:daily:*` accrues a new key
// every day forever — at 1M members that is real memory, never reclaimed.
// Each TTL is long enough to outlive any UI that can still request the period.
const PERIOD_TTL_SECONDS = {
  daily: 60 * 60 * 48, // 2 days
  weekly: 60 * 60 * 24 * 14, // 2 weeks
  monthly: 60 * 60 * 24 * 70, // ~2 months
  global: 60 * 60 * 24 * 400, // refreshed on every write; effectively durable
  hub: 60 * 60 * 24 * 400,
};

const VALID_PERIODS = new Set(["daily", "weekly", "monthly", "global"]);

class LeaderboardCacheService {
  /**
   * ISO-8601 week number. The ISO year can differ from the calendar year in
   * late December / early January, so the year is taken from the adjusted date
   * rather than from the input.
   */
  getIsoWeekKey(d) {
    const temp = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
    );
    // Shift to the Thursday of the current ISO week; its calendar year is the
    // ISO week-numbering year by definition.
    const dayNum = temp.getUTCDay() || 7;
    temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
    return `lb:weekly:${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  /**
   * Builds the sorted-set key for a period.
   * All keys are UTC-anchored so every node in every region agrees on the
   * boundary of "today", regardless of server timezone.
   */
  getKey(period, dateAnchor = new Date()) {
    const d = dateAnchor ? new Date(dateAnchor) : new Date();
    if (Number.isNaN(d.getTime())) {
      throw new TypeError(`Invalid dateAnchor for leaderboard key: ${dateAnchor}`);
    }

    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");

    if (period === "daily") return `lb:daily:${yyyy}-${mm}-${dd}`;
    if (period === "weekly") return this.getIsoWeekKey(d);
    if (period === "monthly") return `lb:monthly:${yyyy}-${mm}`;
    return "lb:global";
  }

  /** Campus Study Hub key for a stream (engineering, medical, ...). */
  getHubKey(streamId) {
    if (!streamId) return null;
    // Normalised so "Engineering" and "engineering" are the same hub, and so a
    // user-supplied stream can never inject a key separator.
    const safe = streamId.toString().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    return safe ? `lb:hub:${safe}` : null;
  }

  ttlFor(period) {
    return PERIOD_TTL_SECONDS[period] || PERIOD_TTL_SECONDS.global;
  }

  /**
   * Records completed focus minutes for a user.
   *
   * Uses ZINCRBY, which is atomic server-side. The previous implementation read
   * the score with ZSCORE and wrote back score+minutes with ZADD; two sessions
   * completing concurrently (or on two nodes) both read the same base value and
   * the second write erased the first — users silently lost focus minutes.
   *
   * @param {string} userId
   * @param {number} minutes  focus minutes to add
   * @param {string} [streamId] optional Campus Hub stream to credit
   */
  async recordSessionFocus(userId, minutes, streamId = null) {
    if (!userId) return null;

    const amount = Number(minutes);
    // Reject non-finite and non-positive values: a NaN would poison the sorted
    // set score and a negative value would let a client subtract from rivals.
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const uid = userId.toString();
    const now = new Date();

    const targets = [
      { key: this.getKey("daily", now), ttl: this.ttlFor("daily") },
      { key: this.getKey("weekly", now), ttl: this.ttlFor("weekly") },
      { key: this.getKey("monthly", now), ttl: this.ttlFor("monthly") },
      { key: this.getKey("global", now), ttl: this.ttlFor("global") },
    ];

    const hubKey = this.getHubKey(streamId);
    if (hubKey) targets.push({ key: hubKey, ttl: this.ttlFor("hub") });

    // Increments are independent; one failing key must not abandon the rest.
    const results = await Promise.allSettled(
      targets.map(({ key, ttl }) => cache.zincrby(key, amount, uid, ttl)),
    );

    const failed = results.filter((r) => r.status === "rejected");
    if (failed.length > 0) {
      console.error(
        `[Leaderboard] ${failed.length}/${targets.length} score increments failed for ${uid}:`,
        failed[0].reason?.message,
      );
    }

    // Note: payload caches are deliberately NOT invalidated here.
    //
    // The payload cache exists to absorb the thundering herd on the top-50
    // endpoint. Invalidating it on every completed session would, at peak write
    // volume, keep it permanently cold and send every read to the sorted set —
    // exactly the load it was built to prevent. A 15-30s TTL means the board can
    // lag by at most that long, which is acceptable for a leaderboard and is the
    // trade the design intends. A user's OWN rank is always read live via
    // getUserRank, so their personal position updates immediately.

    return {
      applied: results.length - failed.length,
      failed: failed.length,
    };
  }

  /**
   * Top N entries for a period, in O(log N + K).
   * @returns {Array<{userId: string, rawMinutes: number, rank: number}>}
   */
  async getTopUsers(period, dateAnchor, limit = 50) {
    const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 500);
    const key = this.getKey(period, dateAnchor);
    return this.readTop(key, safeLimit);
  }

  /** Top N entries for a Campus Hub stream. */
  async getHubTopUsers(streamId, limit = 50) {
    const key = this.getHubKey(streamId);
    if (!key) return [];
    const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 500);
    return this.readTop(key, safeLimit);
  }

  async readTop(key, safeLimit) {
    const withScores = await cache.zrevrange(key, 0, safeLimit - 1, true);

    const rankings = [];
    for (let i = 0; i < withScores.length; i += 2) {
      rankings.push({
        userId: withScores[i],
        rawMinutes: Number(withScores[i + 1]) || 0,
        rank: rankings.length + 1,
      });
    }
    return rankings;
  }

  /**
   * A single user's 1-based rank and score, in O(log N).
   * Returns null when the user has no score for the period.
   */
  async getUserRank(period, dateAnchor, userId) {
    if (!userId) return null;
    const key = this.getKey(period, dateAnchor);
    const uid = userId.toString();

    // Both lookups hit the same key; issuing them together halves the latency.
    const [rank0, score] = await Promise.all([
      cache.zrevrank(key, uid),
      cache.zscore(key, uid),
    ]);

    if (rank0 === null) return null;
    return {
      rank: rank0 + 1,
      rawMinutes: Number(score) || 0,
    };
  }

  /** Total ranked members for a period — used to render "rank X of Y". */
  async getPopulation(period, dateAnchor) {
    return cache.zcard(this.getKey(period, dateAnchor));
  }

  /**
   * Warms a period from a database aggregation (cold start / cache rebuild).
   * Writes absolute scores via a single pipelined ZADD rather than one round
   * trip per user, which matters when seeding thousands of entries.
   */
  async seedUserScores(period, dateAnchor, userScores) {
    if (!Array.isArray(userScores) || userScores.length === 0) return false;
    const key = this.getKey(period, dateAnchor);

    const entries = userScores
      .filter((item) => item && item.userId && Number.isFinite(Number(item.minutes)))
      .map((item) => ({ member: item.userId.toString(), score: Number(item.minutes) }));

    if (entries.length === 0) return false;
    return cache.zaddMany(key, entries, this.ttlFor(period));
  }

  /** Memoized top-N response payload. */
  async getCachedPayload(cacheKey) {
    try {
      return await cache.get(`payload:${cacheKey}`);
    } catch {
      // A cache miss and a cache outage are the same thing to the caller: fall
      // through to the live query rather than failing the request.
      return null;
    }
  }

  async setCachedPayload(cacheKey, payload, ttlSeconds = 30) {
    try {
      return await cache.set(`payload:${cacheKey}`, payload, ttlSeconds);
    } catch {
      return false;
    }
  }

  /** Explicit invalidation, for admin corrections and tests. */
  async invalidatePeriod(period, dateAnchor) {
    const key = this.getKey(period, dateAnchor);
    await cache.delMany([key, `payload:${key}`]);
  }

  isValidPeriod(period) {
    return VALID_PERIODS.has(period);
  }
}

const leaderboardCacheService = new LeaderboardCacheService();
leaderboardCacheService.PERIOD_TTL_SECONDS = PERIOD_TTL_SECONDS;

module.exports = leaderboardCacheService;
