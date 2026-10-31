const { DomainEventBus } = require("../src/events/domainEventBus");

describe("DomainEventBus (Observer Pattern & Single Responsibility)", () => {
  it("delivers events to registered observers", (done) => {
    const bus = new DomainEventBus();
    const eventPayload = { userId: "user-123", duration: 1500, type: "focus" };

    bus.on(DomainEventBus.Events.SESSION_COMPLETED, (payload) => {
      expect(payload).toEqual(eventPayload);
      done();
    });

    bus.publish(DomainEventBus.Events.SESSION_COMPLETED, eventPayload);
  });

  it("handles asynchronous subscribers cleanly with publishAsync", async () => {
    const bus = new DomainEventBus();
    let handled = false;

    bus.on(DomainEventBus.Events.XP_AWARDED, async (payload) => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      handled = payload.amount === 50;
    });

    await bus.publishAsync(DomainEventBus.Events.XP_AWARDED, { amount: 50 });
    expect(handled).toBe(true);
  });

  it("contains subscriber errors without interrupting the event loop", () => {
    const bus = new DomainEventBus();
    bus.on(DomainEventBus.Events.TASK_COMPLETED, () => {
      throw new Error("Intentional subscriber crash");
    });

    // Should not throw
    expect(() => {
      bus.publish(DomainEventBus.Events.TASK_COMPLETED, { taskId: "task-99" });
    }).not.toThrow();
  });
});
