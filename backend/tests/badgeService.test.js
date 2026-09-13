const { ALL_BADGES, evaluateUserBadges } = require("../src/services/badgeService");

describe("Badge Service Unit Tests", () => {
  describe("Badge Catalog Definition & Normalization", () => {
    test("defines exactly 21 badges", () => {
      expect(ALL_BADGES.length).toBe(21);
    });

    test("every badge contains valid required schema fields", () => {
      const validTiers = ["bronze", "silver", "gold", "platinum"];
      const validRarities = ["common", "uncommon", "rare", "epic", "legendary"];
      const validCategories = ["streaks", "sessions", "rooms", "xp", "milestones", "special"];

      ALL_BADGES.forEach((badge) => {
        expect(badge.id).toBeDefined();
        expect(typeof badge.id).toBe("string");
        expect(badge.name).toBeDefined();
        expect(typeof badge.name).toBe("string");
        expect(badge.description).toBeDefined();
        expect(badge.icon).toBeDefined();
        expect(validTiers).toContain(badge.tier);
        expect(validRarities).toContain(badge.rarity);
        expect(validCategories).toContain(badge.category);
        expect(typeof badge.target).toBe("number");
        expect(badge.target).toBeGreaterThan(0);
      });
    });

    test("contains unique badge IDs", () => {
      const ids = ALL_BADGES.map((b) => b.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ALL_BADGES.length);
    });

    test("contains all planned category groups", () => {
      const categories = new Set(ALL_BADGES.map((b) => b.category));
      expect(categories.has("streaks")).toBe(true);
      expect(categories.has("sessions")).toBe(true);
      expect(categories.has("rooms")).toBe(true);
      expect(categories.has("xp")).toBe(true);
      expect(categories.has("milestones")).toBe(true);
      expect(categories.has("special")).toBe(true);
    });
  });

  describe("evaluateUserBadges Unlock Logic", () => {
    let mockUser;

    beforeEach(() => {
      mockUser = {
        earnedBadges: [],
        badges: [],
        xp: { total: 0, level: 1 },
        currentStreak: 0,
        longestStreak: 0,
        roomsJoined: 0,
      };
    });

    test("awards first_focus on 10+ XP", () => {
      mockUser.xp.total = 10;
      const newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "first_focus")).toBe(true);
      expect(mockUser.badges).toContain("first_focus");
    });

    test("awards XP milestone badges progressively", () => {
      mockUser.xp.total = 1000;
      let newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "xp_1000")).toBe(true);

      mockUser.xp.total = 5000;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "xp_5000")).toBe(true);

      mockUser.xp.total = 10000;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "xp_10000")).toBe(true);
    });

    test("awards streak badges based on current streak", () => {
      mockUser.currentStreak = 7;
      let newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "streak_7")).toBe(true);

      mockUser.currentStreak = 30;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "streak_30")).toBe(true);

      mockUser.currentStreak = 100;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "streak_100")).toBe(true);
    });

    test("awards consistency_master badge for long-term consistency", () => {
      mockUser.currentStreak = 60;
      const newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "consistency_master")).toBe(true);
    });

    test("awards level milestone badges", () => {
      mockUser.xp.level = 5;
      let newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "level_5")).toBe(true);

      mockUser.xp.level = 10;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "level_10")).toBe(true);
    });

    test("awards room badges for joining and hosting", () => {
      mockUser.roomsJoined = 1;
      let newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "room_social")).toBe(true);

      mockUser.roomsJoined = 20;
      newly = evaluateUserBadges(mockUser);
      expect(newly.some((b) => b.id === "room_veteran")).toBe(true);

      newly = evaluateUserBadges(mockUser, { roomsHosted: 5 });
      expect(newly.some((b) => b.id === "room_host")).toBe(true);
    });

    test("awards time-of-day special badges (night_owl & early_bird)", () => {
      let newly = evaluateUserBadges(mockUser, { sessionHour: 23 });
      expect(newly.some((b) => b.id === "night_owl")).toBe(true);

      newly = evaluateUserBadges(mockUser, { sessionHour: 5 });
      expect(newly.some((b) => b.id === "early_bird")).toBe(true);
    });

    test("awards session count badges (sessions_10, sessions_50, centurion, sessions_500)", () => {
      let newly = evaluateUserBadges(mockUser, { totalPomodoroCount: 10 });
      expect(newly.some((b) => b.id === "sessions_10")).toBe(true);

      newly = evaluateUserBadges(mockUser, { totalPomodoroCount: 50 });
      expect(newly.some((b) => b.id === "sessions_50")).toBe(true);

      newly = evaluateUserBadges(mockUser, { totalPomodoroCount: 100 });
      expect(newly.some((b) => b.id === "centurion")).toBe(true);

      newly = evaluateUserBadges(mockUser, { totalPomodoroCount: 500 });
      expect(newly.some((b) => b.id === "sessions_500")).toBe(true);
    });

    test("awards marathon badge for 240+ daily focus minutes", () => {
      const newly = evaluateUserBadges(mockUser, { dailyFocusMinutes: 240 });
      expect(newly.some((b) => b.id === "marathon")).toBe(true);
    });

    test("awards leaderboard_top3 when rank is <= 3", () => {
      const newly = evaluateUserBadges(mockUser, { leaderboardRank: 2 });
      expect(newly.some((b) => b.id === "leaderboard_top3")).toBe(true);
    });

    test("never re-awards badges that the user already has", () => {
      mockUser.xp.total = 10;
      let newly = evaluateUserBadges(mockUser);
      expect(newly.length).toBeGreaterThanOrEqual(1);

      // Second evaluation with same conditions
      newly = evaluateUserBadges(mockUser);
      expect(newly.length).toBe(0);
    });
  });
});
