const { Server } = require("socket.io");
const socketAuth = require("./socketAuth");
const registerRoomHandlers = require("./roomManager");
const { registerChatHandlers } = require("./chatManager");
const distributedPresence = require("./distributedPresence");
const { attachSocketThrottle } = require("./socketThrottle");
const {
  initRedis,
  getPubSubPair,
  isClusterCapable,
} = require("../infrastructure/cache/redisAdapter");

const isProduction = process.env.NODE_ENV === "production";

function resolveAllowedOrigins() {
  const configured = (
    process.env.FRONTEND_URLS ||
    process.env.FRONTEND_URL ||
    (isProduction ? "" : "http://localhost:5173,http://127.0.0.1:5173")
  )
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  return configured;
}

function buildCorsOriginCheck(allowedOrigins) {
  return (origin, callback) => {
    // Non-browser clients (mobile shells, the Chrome extension service worker)
    // send no Origin header.
    if (!origin) return callback(null, true);

    const normalised = origin.replace(/\/$/, "");

    if (allowedOrigins.includes(normalised)) return callback(null, true);

    // Localhost is allowed outside production only. Previously this ran in
    // production too, and both branches called callback(null, true) anyway,
    // which meant the allowlist was never actually enforced.
    if (
      !isProduction &&
      (normalised.startsWith("http://localhost:") ||
        normalised.startsWith("http://127.0.0.1:"))
    ) {
      return callback(null, true);
    }

    console.warn(`[Sockets] Rejected WebSocket handshake from untrusted origin: ${origin}`);
    return callback(new Error("Origin not allowed"));
  };
}

/**
 * Attaches the Redis adapter so room broadcasts reach every node.
 *
 * Without this, io.to('user:X').emit() only reaches sockets held by the process
 * that made the call. Behind a load balancer with N nodes, roughly (N-1)/N of
 * all DMs, room messages and presence updates are silently dropped.
 */
async function attachClusterAdapter(io) {
  try {
    await initRedis();
  } catch (err) {
    // REDIS_URL was set but unusable. In production that means the cluster
    // invariant is broken, so fail loudly at boot rather than serving a
    // silently broken multi-node deployment.
    if (isProduction) throw err;
    console.warn("[Sockets] Redis unavailable, continuing single-node:", err.message);
    return false;
  }

  if (!isClusterCapable()) {
    if (isProduction) {
      console.warn(
        "[Sockets] Running WITHOUT a Redis adapter. This is only safe with a " +
          "single backend instance - real-time delivery will be partial if you " +
          "scale beyond one node.",
      );
    }
    return false;
  }

  let createAdapter;
  try {
    ({ createAdapter } = require("@socket.io/redis-adapter"));
  } catch {
    const message =
      "Redis is configured but '@socket.io/redis-adapter' is not installed; " +
      "cross-node real-time delivery is unavailable.";
    if (isProduction) throw new Error(message);
    console.warn(`[Sockets] ${message}`);
    return false;
  }

  const pair = getPubSubPair();
  if (!pair) return false;

  io.adapter(createAdapter(pair.pubClient, pair.subClient));
  console.log("[Sockets] Socket.IO Redis adapter attached - cluster fanout active");
  return true;
}

/**
 * Handlers destructure their payload, so a client that omits it (or sends null)
 * would throw outside their try blocks, and an unhandled rejection exits the
 * process. Guarantees argument 1 is always an object; an ack callback stays last.
 */
function ensurePayloadObject(packet, next) {
  const payload = packet[1];
  if (payload === undefined || typeof payload === "function") packet.splice(1, payload ? 0 : 1, {});
  else if (payload === null || typeof payload !== "object") packet[1] = {};
  next();
}

function initSocketServer(server) {
  const allowedOrigins = resolveAllowedOrigins();

  if (isProduction && allowedOrigins.length === 0) {
    console.warn(
      "[Sockets] FRONTEND_URLS is not set in production; all browser origins " +
        "will be rejected. Set it to your frontend origin(s).",
    );
  }

  const io = new Server(server, {
    cors: {
      origin: buildCorsOriginCheck(allowedOrigins),
      credentials: true,
    },
    transports: ["websocket", "polling"],
    pingTimeout: 60000,
    pingInterval: 25000,
    // Cap inbound frame size. Defaults to 1MB; chat and timer payloads are
    // tiny, so a smaller ceiling shrinks the memory a flood can pin per socket.
    maxHttpBufferSize: Number(process.env.SOCKET_MAX_BUFFER) || 256 * 1024,
    // Compress only payloads worth the CPU.
    perMessageDeflate: { threshold: 1024 },
    connectionStateRecovery: {
      // Lets a client that dropped briefly resume its rooms and missed packets
      // instead of re-running the whole join handshake.
      maxDisconnectionDuration: 2 * 60 * 1000,
      skipMiddlewares: false,
    },
  });

  // Cluster fanout is attached asynchronously. Connections accepted before the
  // adapter is live are still served correctly by the in-memory adapter.
  attachClusterAdapter(io).catch((err) => {
    console.error("[Sockets] Fatal cluster adapter failure:", err.message);
    if (isProduction) {
      // A production cluster without fanout corrupts real-time delivery in ways
      // users experience as lost messages. Refuse to serve in that state.
      process.exitCode = 1;
      server.close();
    }
  });

  distributedPresence.setIO(io);

  io.use(socketAuth);

  io.on("connection", (socket) => {
    attachSocketThrottle(socket);
    socket.use(ensurePayloadObject);
    registerRoomHandlers(io, socket);
    registerChatHandlers(io, socket);
  });

  return io;
}

module.exports = initSocketServer;
module.exports.ensurePayloadObject = ensurePayloadObject;
module.exports.buildCorsOriginCheck = buildCorsOriginCheck;
module.exports.resolveAllowedOrigins = resolveAllowedOrigins;
