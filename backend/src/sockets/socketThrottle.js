/**
 * Per-socket inbound frame throttling (token bucket).
 *
 * An authenticated socket can otherwise emit events as fast as it can write,
 * and every event costs us a DB write or a cluster-wide broadcast. One abusive
 * client is enough to saturate a node, so each socket gets a refilling bucket.
 *
 * Tokens refill continuously rather than in fixed windows, so a client that
 * stays within its rate is never penalised at a window boundary.
 */

const CAPACITY = Number(process.env.SOCKET_RATE_BURST) || 20; // burst size
const REFILL_PER_SEC = Number(process.env.SOCKET_RATE_PER_SEC) || 20;

// Events exempt from throttling: transport-level frames and cheap acks that
// clients legitimately send in bursts.
const EXEMPT_EVENTS = new Set(["disconnect", "disconnecting", "ping", "pong"]);

// Some events are far more expensive than a chat message and get a stricter
// multiplier (each occurrence costs this many tokens).
const EVENT_COST = {
  "dm:send": 2,
  "room:chat": 2,
  "room:message": 2,
  "ai:generate": 10,
};

class TokenBucket {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  refill() {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    if (elapsedSec <= 0) return;
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSec);
    this.lastRefill = now;
  }

  tryConsume(cost = 1) {
    this.refill();
    if (this.tokens < cost) return false;
    this.tokens -= cost;
    return true;
  }

  /** Seconds until `cost` tokens are available, for the client's backoff hint. */
  retryAfterSeconds(cost = 1) {
    const deficit = Math.max(0, cost - this.tokens);
    return Math.ceil((deficit / this.refillPerSec) * 10) / 10;
  }
}

/**
 * Installs the throttle on a socket.
 *
 * Uses socket.use(), which intercepts every inbound event before its handler
 * runs — so a throttled frame costs us nothing but the check itself.
 */
function attachSocketThrottle(socket, options = {}) {
  const bucket = new TokenBucket(
    options.capacity || CAPACITY,
    options.refillPerSec || REFILL_PER_SEC,
  );

  let violations = 0;
  const maxViolations = options.maxViolations || 50;

  socket.use(([event, ...args], next) => {
    if (EXEMPT_EVENTS.has(event)) return next();

    const cost = EVENT_COST[event] || 1;
    if (bucket.tryConsume(cost)) {
      return next();
    }

    violations += 1;

    // Socket.IO acks are the last argument when the client passed a callback.
    // Answer it so the client's promise settles instead of hanging.
    const ack = args[args.length - 1];
    if (typeof ack === "function") {
      ack({
        success: false,
        error: "Rate limit exceeded. Slow down.",
        retryAfter: bucket.retryAfterSeconds(cost),
      });
    }

    socket.emit("rate:limited", {
      event,
      retryAfter: bucket.retryAfterSeconds(cost),
    });

    if (violations >= maxViolations) {
      console.warn(
        `[SocketThrottle] Disconnecting socket ${socket.id} after ${violations} rate violations`,
      );
      socket.disconnect(true);
      return;
    }

    // Swallow the frame: do NOT call next(), so the handler never runs.
    // Passing an Error here would instead surface as a socket 'error' event.
  });

  return bucket;
}

module.exports = {
  attachSocketThrottle,
  TokenBucket,
  CAPACITY,
  REFILL_PER_SEC,
};
