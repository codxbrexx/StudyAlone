/**
 * Centralized XP reward values and anti-abuse limits
 */

const XP_EVENTS = {
  focus_session_25min: 10,       // 10 XP per 25 focused minutes
  task_completed: 15,            // 15 XP for completing a task
  daily_goal_reached: 30,        // 30 XP once per day
  daily_streak_continuation: 10, // 10 XP once per day
  weekly_goal_completed: 100,    // 100 XP once per week
  focus_room_session: 20,        // 20 XP for focus room session
  streak_7_day_bonus: 50,        // 50 XP milestone bonus
  streak_30_day_bonus: 200,      // 200 XP milestone bonus
};

const ANTI_ABUSE_CONFIG = {
  MAX_DAILY_XP: 500,             // Max XP a user can earn per calendar day
  MIN_SESSION_SECONDS: 60,       // Minimum duration to award any XP
};

module.exports = {
  XP_EVENTS,
  ANTI_ABUSE_CONFIG,
};

