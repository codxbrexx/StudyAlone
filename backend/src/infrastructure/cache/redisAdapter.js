const cache = require("./cacheClient");

/**
 * Redis bootstrap for the cluster.
 *
 * Creates three logical connections, because Redis requires them:
 *   1. command  - GET/SET/ZADD/ZINCRBY etc. (cache.redisClient)
 *   2. publisher - Socket.IO adapter publisher
 *   3. subscriber - Pub/Sub receive side. A connection in subscribe mode cannot
 *      issue ordinary commands, so it must be separate from (1).
 *
 * If REDIS_URL is unset the process runs single-node on the in-memory engine.
 * That is correct for dev and CI, but it is NOT safe for more than one
 * production instance — see isClusterCapable().
 */

let initPromise = null;
let publisherClient = null;
let subscriberClient = null;

function buildConnectionOptions() {
  const url = process.env.REDIS_URL || process.env.REDIS_TLS_URL;

  const shared = {
    // Let commands queue during a brief reconnect rather than failing fast.
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    connectTimeout: 10000,
    // Exponential backoff, capped. Returning a number keeps retrying; the
    // client never gives up permanently, so a Redis restart self-heals.
    retryStrategy(times) {
      return Math.min(times * 200, 5000);
    },
    reconnectOnError(err) {
      // A failover promotes a replica; the old primary starts replying READONLY.
      // Reconnecting picks up the new primary.
      return err.message.includes("READONLY");
    },
  };

  if (url) return { url, options: shared };

  return {
    url: null,
    options: {
      ...shared,
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      username: process.env.REDIS_USERNAME || undefined,
      db: Number(process.env.REDIS_DB) || 0,
    },
  };
}

function createClient(Redis, label) {
  const { url, options } = buildConnectionOptions();
  const client = url ? new Redis(url, options) : new Redis(options);

  // 'error' fires on every failed reconnect attempt. Without a listener ioredis
  // emits an unhandled 'error' event and crashes the process.
  client.on("error", (err) => {
    console.error(`[Cache] Redis ${label} error:`, err.message);
  });

  return client;
}

/**
 * Connects to Redis, or resolves immediately in memory mode.
 * Idempotent: concurrent callers share one in-flight attempt.
 */
async function initRedis() {
  if (initPromise) return initPromise;
  initPromise = connect();
  return initPromise;
}

async function connect() {
  const hasConfig = Boolean(
    process.env.REDIS_URL || process.env.REDIS_TLS_URL || process.env.REDIS_HOST,
  );

  if (!hasConfig) {
    console.log(
      "[Cache] No REDIS_URL configured - running single-node on the in-memory cache engine",
    );
    return cache;
  }

  let Redis;
  try {
    Redis = require("ioredis");
  } catch {
    // This used to be the silent path that made the whole Redis story dead
    // code. Now it is a hard failure: REDIS_URL was set, so the operator
    // expects clustering, and pretending to have it is worse than crashing.
    throw new Error(
      "REDIS_URL is configured but the 'ioredis' package is not installed. " +
        "Run `npm install ioredis` or unset REDIS_URL to run single-node.",
    );
  }

  const command = createClient(Redis, "command");
  publisherClient = createClient(Redis, "publisher");
  subscriberClient = createClient(Redis, "subscriber");

  // 'ready' (not 'connect') means the handshake and auth finished and the
  // client can serve commands.
  command.on("ready", () => {
    cache.isRedis = true;
    cache.redisClient = command;
    console.log("[Cache] Redis command connection ready - distributed mode active");
  });

  // Flip back to degraded rather than silently serving the wrong keyspace.
  command.on("end", () => {
    cache.isRedis = false;
    console.warn("[Cache] Redis command connection closed - distributed mode suspended");
  });

  subscriberClient.on("ready", () => {
    cache.resubscribeAll();
  });

  // Wire the subscriber message pump before awaiting, so messages published
  // during startup are not dropped.
  cache.attachSubscriber(subscriberClient);

  // Wait for the command connection so callers that immediately read the cache
  // see the real backend instead of racing the 'ready' event.
  await new Promise((resolve, reject) => {
    if (command.status === "ready") return resolve();
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onFail = (err) => {
      cleanup();
      reject(err instanceof Error ? err : new Error("Redis connection failed"));
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Redis connection timed out after 15000ms"));
    }, 15000);

    function cleanup() {
      clearTimeout(timer);
      command.off("ready", onReady);
      command.off("error", onFail);
    }

    command.once("ready", onReady);
    command.once("error", onFail);
  });

  cache.isRedis = true;
  cache.redisClient = command;
  return cache;
}

/**
 * Publisher/subscriber pair for the Socket.IO Redis adapter.
 * Returns null in memory mode, which is how the socket layer decides whether
 * cross-node fanout is available.
 */
function getPubSubPair() {
  if (!publisherClient || !subscriberClient) return null;
  // The Socket.IO adapter needs its own subscriber: it uses binary pmessage
  // subscriptions that would collide with our presence channels.
  return {
    pubClient: publisherClient,
    subClient: subscriberClient.duplicate(),
  };
}

/**
 * True when this process can exchange real-time messages with sibling nodes.
 * When false, running more than one instance silently breaks DMs, room chat
 * and presence, because each node only knows its own sockets.
 */
function isClusterCapable() {
  return cache.usingRedis && Boolean(publisherClient && subscriberClient);
}

async function closeRedis() {
  const clients = [publisherClient, subscriberClient].filter(Boolean);
  publisherClient = null;
  subscriberClient = null;
  initPromise = null;
  await Promise.all(clients.map((c) => c.quit().catch(() => c.disconnect())));
  await cache.close();
}

module.exports = {
  initRedis,
  getPubSubPair,
  isClusterCapable,
  closeRedis,
  cache,
};
