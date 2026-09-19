const cache = require("../infrastructure/cache/cacheClient");

/**
 * DistributedPresence
 *
 * Provides cluster-wide real-time presence tracking across multiple
 * Node.js instances behind an Application Load Balancer.
 * Supports multi-device connections (PWA, Web, Chrome Extension) with
 * distributed heartbeats and Pub/Sub presence broadcast.
 */
class DistributedPresence {
  constructor() {
    this.localSockets = new Map(); // userId -> Set<socketId>
    this.setupPubSub();
  }

  setupPubSub() {
    cache.subscribe("presence:update", (data) => {
      if (this.ioInstance && data && data.userId) {
        this.ioInstance.emit("presence:update", data);
      }
    });
  }

  setIO(io) {
    this.ioInstance = io;
  }

  async userConnected(userId, socketId) {
    if (!userId || !socketId) return;
    const uid = userId.toString();

    if (!this.localSockets.has(uid)) {
      this.localSockets.set(uid, new Set());
    }
    this.localSockets.get(uid).add(socketId);

    // Update distributed cache key with 2-minute TTL
    await cache.set(`presence:${uid}`, { online: true, lastSeen: Date.now() }, 120);

    // Publish to all clustered instances
    await cache.publish("presence:update", {
      userId: uid,
      isOnline: true,
      timestamp: new Date().toISOString(),
    });
  }

  async userDisconnected(userId, socketId) {
    if (!userId || !socketId) return;
    const uid = userId.toString();

    if (this.localSockets.has(uid)) {
      const sockets = this.localSockets.get(uid);
      sockets.delete(socketId);
      if (sockets.size === 0) {
        this.localSockets.delete(uid);

        // Delete from distributed cache
        await cache.del(`presence:${uid}`);

        // Publish to all clustered instances
        await cache.publish("presence:update", {
          userId: uid,
          isOnline: false,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  async isOnline(userId) {
    if (!userId) return false;
    const uid = userId.toString();

    // Check local sockets first (fast path)
    if (this.localSockets.has(uid) && this.localSockets.get(uid).size > 0) {
      return true;
    }

    // Check distributed cache (cluster path)
    const remote = await cache.get(`presence:${uid}`);
    return !!(remote && remote.online);
  }

  getLocalOnlineUserIds() {
    return Array.from(this.localSockets.keys());
  }

  getSocketCount(userId) {
    const uid = userId?.toString();
    return this.localSockets.get(uid)?.size || 0;
  }
}

const distributedPresence = new DistributedPresence();

module.exports = distributedPresence;
