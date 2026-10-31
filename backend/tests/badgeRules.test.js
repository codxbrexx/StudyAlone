const { BadgeRuleRegistry, BadgeRule } = require("../src/services/badges/badgeRules");

describe("BadgeRuleRegistry (Specification Pattern & OCP)", () => {
  it("evaluates default milestone and streak specifications", () => {
    const registry = new BadgeRuleRegistry();
    const awarded = [];
    const tryAward = (id) => awarded.push(id);

    // User with 15 XP, 7-day streak, 1 room joined
    const user = {
      xp: { total: 15, level: 1 },
      currentStreak: 7,
      roomsJoined: 1,
    };

    registry.evaluate(user, {}, tryAward);

    expect(awarded).toContain("first_focus");
    expect(awarded).toContain("streak_7");
    expect(awarded).toContain("room_social");
    expect(awarded).not.toContain("streak_30");
  });

  it("allows dynamic extension of badge rules without modifying evaluation loop (OCP)", () => {
    const registry = new BadgeRuleRegistry();
    const awarded = [];

    // Custom badge rule: Study champion who completed 10 focus sessions on a Sunday
    registry.registerRule("sunday_warrior", (_user, ctx) => ctx.dayOfWeek === "Sunday" && ctx.sessionCount >= 10);

    registry.evaluate({}, { dayOfWeek: "Sunday", sessionCount: 12 }, (id) => awarded.push(id));
    expect(awarded).toContain("sunday_warrior");

    const nonMatchingAwarded = [];
    registry.evaluate({}, { dayOfWeek: "Monday", sessionCount: 12 }, (id) => nonMatchingAwarded.push(id));
    expect(nonMatchingAwarded).not.toContain("sunday_warrior");
  });
});
