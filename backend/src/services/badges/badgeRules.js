/**
 * Badge Rule Specifications (Specification / Strategy Pattern)
 *
 * Implements:
 * - Open/Closed Principle (OCP): New badge criteria can be added by registering a rule specification
 *   without modifying the core evaluation engine.
 * - Single Responsibility Principle (SRP): Isolates each badge's qualification predicate into a declarative rule.
 */

class BadgeRule {
  /**
   * @param {string} badgeId - Identifier of the badge in the catalog
   * @param {Function} predicate - Function (user, context) => boolean
   */
  constructor(badgeId, predicate) {
    this.badgeId = badgeId;
    this.predicate = predicate;
  }

  isSatisfiedBy(user, context = {}) {
    try {
      return Boolean(this.predicate(user, context));
    } catch (err) {
      return false;
    }
  }
}

class BadgeRuleRegistry {
  constructor() {
    this.rules = [];
    this.registerDefaultRules();
  }

  registerRule(badgeId, predicate) {
    this.rules.push(new BadgeRule(badgeId, predicate));
  }

  registerDefaultRules() {
    // XP Milestones
    this.registerRule("first_focus", (u) => (u.xp?.total || 0) >= 10);
    this.registerRule("xp_1000", (u) => (u.xp?.total || 0) >= 1000);
    this.registerRule("xp_5000", (u) => (u.xp?.total || 0) >= 5000);
    this.registerRule("xp_10000", (u) => (u.xp?.total || 0) >= 10000);

    // Streak Milestones
    this.registerRule("streak_7", (u) => (u.currentStreak || 0) >= 7);
    this.registerRule("streak_30", (u) => (u.currentStreak || 0) >= 30);
    this.registerRule("streak_100", (u) => (u.currentStreak || 0) >= 100);
    this.registerRule(
      "consistency_master",
      (u) => (u.currentStreak || 0) >= 60 || ((u.currentStreak || 0) >= 30 && (u.longestStreak || 0) >= 60)
    );

    // Level Milestones
    this.registerRule("level_5", (u) => (u.xp?.level || 1) >= 5);
    this.registerRule("level_10", (u) => (u.xp?.level || 1) >= 10);

    // Social & Rooms
    this.registerRule("room_social", (u) => (u.roomsJoined || 0) >= 1);
    this.registerRule("room_veteran", (u) => (u.roomsJoined || 0) >= 20);
    this.registerRule("room_host", (_u, ctx) => (ctx.roomsHosted || 0) >= 5);

    // Time of Day Focus Sessions
    this.registerRule("night_owl", (_u, ctx) => {
      if (ctx.sessionHour === undefined) return false;
      return ctx.sessionHour >= 22 || ctx.sessionHour < 4;
    });
    this.registerRule("early_bird", (_u, ctx) => {
      if (ctx.sessionHour === undefined) return false;
      return ctx.sessionHour >= 4 && ctx.sessionHour < 7;
    });

    // Session Volume Counts
    this.registerRule("sessions_10", (_u, ctx) => (ctx.totalPomodoroCount || 0) >= 10);
    this.registerRule("sessions_50", (_u, ctx) => (ctx.totalPomodoroCount || 0) >= 50);
    this.registerRule("centurion", (_u, ctx) => (ctx.totalPomodoroCount || 0) >= 100);
    this.registerRule("sessions_500", (_u, ctx) => (ctx.totalPomodoroCount || 0) >= 500);

    // Daily Focus Duration (4+ hours = 240 mins)
    this.registerRule("marathon", (_u, ctx) => (ctx.dailyFocusMinutes || 0) >= 240);

    // Leaderboard Ranking
    this.registerRule(
      "leaderboard_top3",
      (u, ctx) =>
        (ctx.leaderboardRank !== undefined && ctx.leaderboardRank <= 3) ||
        (u.leaderboardRank !== undefined && u.leaderboardRank <= 3)
    );
  }

  evaluate(user, context, tryAwardFn) {
    for (const rule of this.rules) {
      if (rule.isSatisfiedBy(user, context)) {
        tryAwardFn(rule.badgeId);
      }
    }
  }
}

const defaultBadgeRegistry = new BadgeRuleRegistry();

module.exports = {
  BadgeRule,
  BadgeRuleRegistry,
  defaultBadgeRegistry,
};
