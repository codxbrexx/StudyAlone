const EventEmitter = require("events");

/**
 * Domain Event Bus (Observer / Pub-Sub Pattern)
 *
 * Implements:
 * - Single Responsibility Principle (SRP): Decouples core business transactions from secondary side-effects
 *   (e.g., telemetry, cache invalidation, task counter increments, real-time presence notifications).
 * - Open/Closed Principle (OCP): New domain listeners can subscribe to events without modifying existing controllers.
 * - Dependency Inversion Principle (DIP): Event publishers and subscribers interact via standard event contracts.
 */
class DomainEventBus extends EventEmitter {
  constructor() {
    super();
    // Allow up to 50 concurrent domain listeners
    this.setMaxListeners(50);
  }

  /**
   * Domain Event Names Constant
   */
  static get Events() {
    return {
      SESSION_COMPLETED: "session.completed",
      XP_AWARDED: "xp.awarded",
      BADGE_UNLOCKED: "badge.unlocked",
      ROOM_CREATED: "room.created",
      ROOM_JOINED: "room.joined",
      TASK_COMPLETED: "task.completed",
    };
  }

  /**
   * Publish a domain event safely with error containment
   * @param {string} eventName
   * @param {Object} payload
   */
  publish(eventName, payload) {
    try {
      this.emit(eventName, payload);
    } catch (err) {
      console.warn(`[DomainEventBus] Error dispatching event "${eventName}":`, err.message);
    }
  }

  /**
   * Asynchronously publish and wait for all listeners
   * @param {string} eventName
   * @param {Object} payload
   */
  async publishAsync(eventName, payload) {
    const listeners = this.rawListeners(eventName);
    if (!listeners || listeners.length === 0) return;

    await Promise.allSettled(
      listeners.map((listener) => {
        try {
          return Promise.resolve(listener(payload));
        } catch (err) {
          console.warn(`[DomainEventBus] Listener error on "${eventName}":`, err.message);
          return Promise.resolve();
        }
      })
    );
  }
}

const domainEventBus = new DomainEventBus();

module.exports = {
  DomainEventBus,
  domainEventBus,
};
