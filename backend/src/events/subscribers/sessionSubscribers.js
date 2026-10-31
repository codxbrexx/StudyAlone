const Task = require("../../models/Task");
const leaderboardCacheService = require("../../services/leaderboardCacheService");
const { isFirebaseConfigured } = require("../../config/firebase");
const sessionRepository = require("../../infrastructure/firestore/sessionRepository");
const { domainEventBus, DomainEventBus } = require("../domainEventBus");

/**
 * Session Event Subscribers (Observer Pattern)
 *
 * Implements:
 * - Single Responsibility Principle (SRP): Isolates secondary effects of session completion.
 * - Open/Closed Principle (OCP): Enables adding more post-session hooks without touching sessionController.
 */
function registerSessionSubscribers(bus = domainEventBus) {
  bus.on(DomainEventBus.Events.SESSION_COMPLETED, async (event) => {
    const { session, userId, taskId, duration, type } = event;

    // 1. Replicate to Firestore if configured
    if (isFirebaseConfigured && session) {
      sessionRepository
        .createSession({
          id: session._id?.toString() || session.id,
          userId: userId.toString(),
          task: taskId,
          type: session.type || type,
          startTime: session.startTime,
          endTime: session.endTime,
          duration: session.duration || duration,
          mood: session.mood,
        })
        .catch((err) => console.warn("[FirestoreSync] Session subscriber replicate failed:", err.message));
    }

    // 2. Only process focus-type sessions for analytics & tasks
    if (type === "focus" || session?.type === "focus") {
      // Record focus minutes to Leaderboard Redis / Cache
      const focusMinutes = Math.round((duration || 25 * 60) / 60) || 25;
      leaderboardCacheService.recordSessionFocus(userId, focusMinutes).catch((err) => {
        console.warn("[LeaderboardCache] Session subscriber record focus failed:", err.message);
      });

      // Increment completed pomodoro counter on associated task
      if (taskId) {
        try {
          const taskDoc = await Task.findById(taskId);
          if (taskDoc) {
            taskDoc.completedPomodoros = (taskDoc.completedPomodoros || 0) + 1;
            await taskDoc.save();
          }
        } catch (err) {
          console.warn("[SessionSubscribers] Failed to increment task completedPomodoros:", err.message);
        }
      }
    }
  });
}

module.exports = {
  registerSessionSubscribers,
};
