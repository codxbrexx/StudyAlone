const { Server } = require("socket.io");
const socketAuth = require("./socketAuth");
const registerRoomHandlers = require("./roomManager");
const { registerChatHandlers } = require("./chatManager");
const distributedPresence = require("./distributedPresence");
const { initRedis } = require("../infrastructure/cache/redisAdapter");

function initSocketServer(server) {
  // Initialize Redis clustering if configured
  initRedis().catch((err) => {
    console.warn("[Sockets] Redis cluster adapter initialization deferred:", err.message);
  });

  const isProduction = process.env.NODE_ENV === "production";
  const configuredOrigins = (
    process.env.FRONTEND_URLS ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173,http://127.0.0.1:5173"
  )
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (
          !origin ||
          !isProduction ||
          configuredOrigins.includes(origin) ||
          origin.startsWith("http://localhost:") ||
          origin.startsWith("http://127.0.0.1:")
        ) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
      credentials: true,
    },
    transports: ["websocket", "polling"],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Attach distributed presence io instance for cluster-wide Pub/Sub broadcast
  distributedPresence.setIO(io);

  io.use(socketAuth);

  io.on("connection", (socket) => {
    registerRoomHandlers(io, socket);
    registerChatHandlers(io, socket);
  });

  return io;
}

module.exports = initSocketServer;
