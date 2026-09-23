/**
 * Circuit breaker for outbound calls to third-party APIs (Gemini, Razorpay).
 *
 * Why this exists: when an upstream provider degrades, every request queues
 * against it holding a Node handle and a Mongo connection until timeout. At
 * peak that exhausts the event loop and takes down endpoints that have nothing
 * to do with the failing provider. The breaker converts a slow cascading
 * failure into a fast, local, predictable one.
 *
 * States:
 *   CLOSED    - calls pass through; failures are counted in a rolling window.
 *   OPEN      - calls are rejected immediately (or served a fallback).
 *   HALF_OPEN - a single probe is allowed through to test recovery.
 */

const STATES = {
  CLOSED: "CLOSED",
  OPEN: "OPEN",
  HALF_OPEN: "HALF_OPEN",
};

class CircuitOpenError extends Error {
  constructor(name, retryAfterMs) {
    super(`Circuit "${name}" is OPEN; upstream calls are suspended`);
    this.name = "CircuitOpenError";
    this.code = "CIRCUIT_OPEN";
    this.circuit = name;
    this.retryAfterMs = retryAfterMs;
    // Map to 503 so clients and load balancers treat it as a transient
    // dependency failure rather than a client error.
    this.statusCode = 503;
  }
}

class CircuitTimeoutError extends Error {
  constructor(name, timeoutMs) {
    super(`Circuit "${name}" call exceeded ${timeoutMs}ms`);
    this.name = "CircuitTimeoutError";
    this.code = "CIRCUIT_TIMEOUT";
    this.circuit = name;
    this.statusCode = 504;
  }
}

class CircuitBreaker {
  /**
   * @param {object} opts
   * @param {string} opts.name
   * @param {number} [opts.timeoutMs=5000]        per-call deadline
   * @param {number} [opts.failureThreshold=0.5]  failure ratio that trips OPEN
   * @param {number} [opts.windowSize=10]         rolling window of calls
   * @param {number} [opts.resetTimeoutMs=30000]  OPEN duration before HALF_OPEN
   */
  constructor(opts = {}) {
    this.name = opts.name || "unnamed";
    this.timeoutMs = opts.timeoutMs ?? 5000;
    this.failureThreshold = opts.failureThreshold ?? 0.5;
    this.windowSize = opts.windowSize ?? 10;
    this.resetTimeoutMs = opts.resetTimeoutMs ?? 30000;

    this.state = STATES.CLOSED;
    this.results = []; // rolling window of booleans (true = failure)
    this.openedAt = null;
    this.halfOpenProbeInFlight = false;

    this.stats = {
      calls: 0,
      failures: 0,
      successes: 0,
      timeouts: 0,
      shortCircuited: 0,
      opens: 0,
    };
  }

  /**
   * Wraps a promise with the per-call deadline.
   *
   * A hung upstream socket is the failure mode that actually hurts: without a
   * deadline the call may never settle and the breaker would never observe a
   * failure to count.
   */
  async withTimeout(fn) {
    let timer;
    try {
      return await Promise.race([
        fn(),
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new CircuitTimeoutError(this.name, this.timeoutMs)),
            this.timeoutMs,
          );
        }),
      ]);
    } finally {
      // Always clear: a leaked timer keeps the event loop alive and, under load,
      // accumulates one handle per call.
      clearTimeout(timer);
    }
  }

  recordResult(isFailure) {
    this.results.push(isFailure);
    if (this.results.length > this.windowSize) {
      this.results.shift();
    }
  }

  failureRatio() {
    if (this.results.length === 0) return 0;
    const failures = this.results.reduce((n, failed) => n + (failed ? 1 : 0), 0);
    return failures / this.results.length;
  }

  /** Trips only once the window is full, so 1 failure out of 1 call cannot open it. */
  shouldTrip() {
    return (
      this.results.length >= this.windowSize &&
      this.failureRatio() >= this.failureThreshold
    );
  }

  trip() {
    if (this.state === STATES.OPEN) return;
    this.state = STATES.OPEN;
    this.openedAt = Date.now();
    this.stats.opens += 1;
    this.results = [];
    console.warn(
      `[CircuitBreaker] "${this.name}" tripped OPEN; suspending calls for ${this.resetTimeoutMs}ms`,
    );
  }

  close() {
    if (this.state === STATES.CLOSED) return;
    this.state = STATES.CLOSED;
    this.openedAt = null;
    this.results = [];
    this.halfOpenProbeInFlight = false;
    console.log(`[CircuitBreaker] "${this.name}" recovered; state CLOSED`);
  }

  /** Moves OPEN -> HALF_OPEN once the cool-down has elapsed. */
  refreshState() {
    if (this.state !== STATES.OPEN) return;
    if (Date.now() - this.openedAt >= this.resetTimeoutMs) {
      this.state = STATES.HALF_OPEN;
      this.halfOpenProbeInFlight = false;
      console.log(`[CircuitBreaker] "${this.name}" entering HALF_OPEN probe`);
    }
  }

  retryAfterMs() {
    if (this.state !== STATES.OPEN) return 0;
    return Math.max(0, this.resetTimeoutMs - (Date.now() - this.openedAt));
  }

  /**
   * Executes `fn` under the breaker.
   *
   * @param {Function} fn        async operation to protect
   * @param {Function} [fallback] called with the error when the circuit rejects
   *                             or the call fails; lets callers serve cached
   *                             study sheets instead of an error page.
   */
  async execute(fn, fallback) {
    this.refreshState();

    if (this.state === STATES.OPEN) {
      this.stats.shortCircuited += 1;
      const err = new CircuitOpenError(this.name, this.retryAfterMs());
      if (fallback) return fallback(err);
      throw err;
    }

    // In HALF_OPEN let exactly one probe through. Admitting the full load would
    // re-flood an upstream that is still recovering.
    if (this.state === STATES.HALF_OPEN) {
      if (this.halfOpenProbeInFlight) {
        this.stats.shortCircuited += 1;
        const err = new CircuitOpenError(this.name, this.retryAfterMs());
        if (fallback) return fallback(err);
        throw err;
      }
      this.halfOpenProbeInFlight = true;
    }

    this.stats.calls += 1;

    try {
      const result = await this.withTimeout(fn);

      this.stats.successes += 1;
      if (this.state === STATES.HALF_OPEN) {
        this.close();
      } else {
        this.recordResult(false);
      }
      return result;
    } catch (err) {
      this.stats.failures += 1;
      if (err instanceof CircuitTimeoutError) this.stats.timeouts += 1;

      if (this.state === STATES.HALF_OPEN) {
        // The probe failed: go straight back to OPEN for another cool-down.
        this.halfOpenProbeInFlight = false;
        this.state = STATES.CLOSED; // reset so trip() logs and re-opens cleanly
        this.trip();
      } else {
        this.recordResult(true);
        if (this.shouldTrip()) this.trip();
      }

      if (fallback) return fallback(err);
      throw err;
    }
  }

  snapshot() {
    this.refreshState();
    return {
      name: this.name,
      state: this.state,
      failureRatio: Number(this.failureRatio().toFixed(3)),
      retryAfterMs: this.retryAfterMs(),
      ...this.stats,
    };
  }
}

// Named registry so /health/ready can report every breaker's state.
const registry = new Map();

function getBreaker(name, opts = {}) {
  if (!registry.has(name)) {
    registry.set(name, new CircuitBreaker({ name, ...opts }));
  }
  return registry.get(name);
}

function snapshotAll() {
  const out = {};
  for (const [name, breaker] of registry.entries()) {
    out[name] = breaker.snapshot();
  }
  return out;
}

function resetAll() {
  for (const breaker of registry.values()) breaker.close();
  registry.clear();
}

module.exports = {
  CircuitBreaker,
  CircuitOpenError,
  CircuitTimeoutError,
  STATES,
  getBreaker,
  snapshotAll,
  resetAll,
};
