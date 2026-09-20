const cache = require("../infrastructure/cache/cacheClient");

const PRESENCE_CHANNEL = "presence:update";

// How long a presence key survives without a heartbeat. Must be comfortably
// longer than HEARTBEAT_MS so a slow tick never expires a live user.
const PRESENCE_TTL_SECONDS = Number(process.env.PRESENCE_TTL_SECONDS) || 120;
const HEARTBEAT_MS = Number(process.env.PRESENCE_HEARTBEAT_MS) || 45000;

// A page refresh or a phone switching from wifi to cellular closes the socket
// and reopens it within a couple of seconds. Marking the user offline instantly
// makes friends' rosters flicker, so we wait before committing to "offline".
const DISCONNECT_DEBOUNCE_MS = Number(process.env.PRESENCE_DEBOUNCE_MS) || 8000;

/**
 * DistributedPresence
 *
 * Cluster-wide presence across multiple Node instances behind a load balancer.
 * A user is online if ANY socket on ANY node is open, which is what makes
 * multi-device (web + PWA + extension) work correctly.
 *
 * Local sockets are the fast path; the Redis `presence:<userId>` key is the
 * cross-node path. Transitions are published on PRESENCE_CHANNEL so every node
 * can update the rosters of the friends it happens to be holding sockets for.
 */
class DistributedPresence {
  constructor() {
    this.localSockets = new Map(); // userId -> Set<socketId>
    this.heartbeats = new Map(); // userId -> interval handle
    this.pendingOffline = new Map(); // userId -> debounce timeout handle
    this.ioInstance = null;
    this.onPresenceChange = null;
    this.setupPubSub();
  }

  setupPubSub() {
    cache.subscribe(PRESENCE_CHANNEL, (data) => {
      if (!data || !data.userId) return;
      this.deliverToLocalSockets(data);
    });
  }

  setIO(io) {
    this.ioInstance = io;
  }

  /**
   * Registers a callback used to resolve who should see a user's presence
   * (their friends). Injected by the chat layer so this module stays free of
   * database concerns.
   */
  setAudienceResolver(resolver) {
    this.resolveAudience = resolver;
  }

  /**
   * Fans a presence change out to interested sockets on THIS node only.
   *
   * `io.local` is essential. With the Redis adapter installed, a plain
   * `io.to(...).emit()` is itself published to Redis and delivered on every
   * node. Since this method runs on every node in response to a Redis message,
   * a non-local emit would re-broadcast to the whole cluster once per node —
   * O(N^2) message amplification that grows with the node count.
   */
  deliverToLocalSockets(data) {
    if (!this.ioInstance) return;
    const audience = Array.isArray(data.audience) ? data.audience : null;

    if (audience && audience.length > 0) {
      const rooms = audience.map((id) => `user:${id}`);
      this.ioInstance.local.to(rooms).emit(PRESENCE_CHANNEL, {
        userId: data.userId,
        isOnline: data.isOnline,
        timestamp: data.timestamp,
      });
      return;
    }

    // No audience resolved (e.g. the user has no friends loaded): deliver only
    // to the user's own other devices so their UI stays consistent.
    this.ioInstance.local.to(`user:${data.userId}`).emit(PRESENCE_CHANNEL, {
      userId: data.userId,
      isOnline: data.isOnline,
      timestamp: data.timestamp,
    });
  }

  /**
   * Refreshes the distributed presence key while the user holds a socket.
   * Without this the key expires after PRESENCE_TTL_SECONDS and other nodes
   * consider a connected user offline.
   */
  startHeartbeat(uid) {
    if (this.heartbeats.has(uid)) return;

    const timer = setInterval(() => {
      // The user may have gone away between ticks.
      if (!this.hasLocalSockets(uid)) {
        this.stopHeartbeat(uid);
        return;
      }
      cache
        .set(
          `presence:${uid}`,
          { online: true, lastSeen: Date.now() },
          PRESENCE_TTL_SECONDS,
        )
        .catch((err) => {
          console.warn(`[Presence] Heartbeat refresh failed for ${uid}:`, err.message);
        });
    }, HEARTBEAT_MS);

    // Never hold the event loop open on this timer.
    if (timer.unref) timer.unref();
    this.heartbeats.set(uid, timer);
  }

  stopHeartbeat(uid) {
    const timer = this.heartbeats.get(uid);
    if (timer) {
      clearInterval(timer);
      this.heartbeats.delete(uid);
    }
  }

  hasLocalSockets(uid) {
    const sockets = this.localSockets.get(uid);
    return Boolean(sockets && sockets.size > 0);
  }

  cancelPendingOffline(uid) {
    const timer = this.pendingOffline.get(uid);
    if (timer) {
      clearTimeout(timer);
      this.pendingOffline.delete(uid);
      return true;
    }
    return false;
  }

  async userConnected(userId, socketId) {
    if (!userId || !socketId) return;
    const uid = userId.toString();

    const wasOnline = this.hasLocalSockets(uid);

    if (!this.localSockets.has(uid)) {
      this.localSockets.set(uid, new Set());
    }
    this.localSockets.get(uid).add(socketId);

    // A reconnect inside the debounce window: the user never actually went
    // offline, so cancel the pending transition and skip the broadcast.
    const hadPendingOffline = this.cancelPendingOffline(uid);

    await this.writePresence(uid, true);
    this.startHeartbeat(uid);

    // Only announce a genuine offline -> online transition. Opening a second
    // tab must not spam every friend with a redundant "came online".
    if (!wasOnline && !hadPendingOffline) {
      await this.broadcast(uid, true);
    }
  }

  async userDisconnected(userId, socketId) {
    if (!userId || !socketId) return;
    const uid = userId.toString();

    const sockets = this.localSockets.get(uid);
    if (!sockets) return;

    sockets.delete(socketId);
    if (sockets.size > 0) {
      // Other devices/tabs still connected — the user remains online.
      return;
    }

    this.localSockets.delete(uid);
    this.stopHeartbeat(uid);

    // Debounce: wait out refreshes and brief network drops before committing.
    this.cancelPendingOffline(uid);
    const timer = setTimeout(() => {
      this.pendingOffline.delete(uid);
      // Re-check: a reconnect may have landed on this node after the timer was
      // scheduled but before it fired.
      if (this.hasLocalSockets(uid)) return;
      this.commitOffline(uid).catch((err) => {
        console.warn(`[Presence] Failed to commit offline for ${uid}:`, err.message);
      });
    }, DISCONNECT_DEBOUNCE_MS);

    if (timer.unref) timer.unref();
    this.pendingOffline.set(uid, timer);
  }

  /**
   * Finalises the offline transition after the debounce window.
   *
   * Only clears the distributed key if no OTHER node holds a socket for this
   * user. On a multi-node cluster the user may still be connected elsewhere,
   * and deleting the shared key would wrongly mark them offline everywhere.
   */
  async commitOffline(uid) {
    const remote = await cache.get(`presence:${uid}`).catch(() => null);
    if (remote && remote.nodes && remote.nodes > 1) {
      // Another node is still holding this user; just decrement our share.
      await this.writePresence(uid, true, -1);
      return;
    }

    await cache.del(`presence:${uid}`).catch(() => {});
    await this.broadcast(uid, false);
  }

  /**
   * Writes the shared presence key with a node reference count, so one node
   * closing its last socket does not erase a user still connected elsewhere.
   */
  async writePresence(uid, online, nodeDelta = 0) {
    try {
      const existing = await cache.get(`presence:${uid}`).catch(() => null);
      const nodes = Math.max(
        1,
        (existing?.nodes || 0) + (nodeDelta || (existing ? 0 : 1)),
      );
      await cache.set(
        `presence:${uid}`,
        { online, lastSeen: Date.now(), nodes },
        PRESENCE_TTL_SECONDS,
      );
    } catch (err) {
      // Presence is best-effort: a cache blip must never break a socket
      // connection or fail the user's request.
      console.warn(`[Presence] Failed to write presence for ${uid}:`, err.message);
    }
  }

  /**
   * Publishes a presence transition to the whole cluster, resolving the
   * audience once on the originating node rather than N times.
   */
  async broadcast(uid, isOnline) {
    let audience = [];
    if (typeof this.resolveAudience === "function") {
      try {
        audience = (await this.resolveAudience(uid)) || [];
      } catch (err) {
        console.warn(`[Presence] Audience resolution failed for ${uid}:`, err.message);
      }
    }

    await cache.publish(PRESENCE_CHANNEL, {
      userId: uid,
      isOnline,
      audience,
      timestamp: new Date().toISOString(),
    });
  }

  async isOnline(userId) {
    if (!userId) return false;
    const uid = userId.toString();

    // Fast path: a socket on this node.
    if (this.hasLocalSockets(uid)) return true;

    // A disconnect inside the debounce window still counts as online.
    if (this.pendingOffline.has(uid)) return true;

    // Cluster path: a socket on some other node.
    try {
      const remote = await cache.get(`presence:${uid}`);
      return Boolean(remote && remote.online);
    } catch {
      // Cache unavailable: fall back to what this node knows for certain.
      return false;
    }
  }

  /**
   * Resolves online state for many users in one pass — used by the friends
   * roster, which would otherwise issue one cache round trip per friend.
   */
  async areOnline(userIds = []) {
    const result = new Map();
    await Promise.all(
      userIds.map(async (id) => {
        result.set(id.toString(), await this.isOnline(id));
      }),
    );
    return result;
  }

  getLocalOnlineUserIds() {
    return Array.from(this.localSockets.keys());
  }

  getSocketCount(userId) {
    const uid = userId?.toString();
    return this.localSockets.get(uid)?.size || 0;
  }

  /** Total sockets held by this node, reported by the readiness probe. */
  getLocalSocketTotal() {
    let total = 0;
    for (const sockets of this.localSockets.values()) total += sockets.size;
    return total;
  }

  /** Clears all timers and state. Used by tests to avoid leaking handles. */
  reset() {
    for (const timer of this.heartbeats.values()) clearInterval(timer);
    for (const timer of this.pendingOffline.values()) clearTimeout(timer);
    this.heartbeats.clear();
    this.pendingOffline.clear();
    this.localSockets.clear();
  }
}

const distributedPresence = new DistributedPresence();
distributedPresence.PRESENCE_CHANNEL = PRESENCE_CHANNEL;
distributedPresence.DISCONNECT_DEBOUNCE_MS = DISCONNECT_DEBOUNCE_MS;
distributedPresence.PRESENCE_TTL_SECONDS = PRESENCE_TTL_SECONDS;

module.exports = distributedPresence;
