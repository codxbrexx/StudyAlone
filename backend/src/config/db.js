const mongoose = require("mongoose");

/**
 * Cached connection promise.
 *
 * On a traditional long-running server this variable lives for the full
 * process lifetime — connectDB() is called once at startup and every later
 * call finds mongoose.connection.readyState === 1 and returns immediately.
 *
 * On Vercel serverless, the module is cached between invocations of the
 * SAME warm function instance. Storing the promise here means:
 *   - First cold-start: opens a real connection and caches the promise.
 *   - Subsequent warm invocations: skip mongoose.connect() entirely and
 *     reuse the existing socket, preventing Atlas connection-pool exhaustion.
 */
let connectionPromise = null;
let listenersAttached = false;

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

function intFromEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const parsed = parseInt(raw, 10);
  // A typo like MONGO_MAX_POOL_SIZE=fifty would otherwise become NaN and make
  // the driver reject every connection attempt at boot.
  if (!Number.isFinite(parsed) || parsed <= 0) {
    console.warn(`[DB] Ignoring invalid ${name}="${raw}"; using ${fallback}`);
    return fallback;
  }
  return parsed;
}

/**
 * Pool sizing.
 *
 * Serverless defaults are deliberately tiny: each warm lambda holds its own
 * pool, so a large maxPoolSize multiplied by the concurrency ceiling exhausts
 * the Atlas connection limit long before the app is under real load. A
 * long-running clustered server is the opposite case and wants a deep pool to
 * avoid socket starvation at peak QPS.
 */
const DEFAULT_MAX_POOL = isServerless ? 10 : 50;
const DEFAULT_MIN_POOL = isServerless ? 0 : 10;

/**
 * zstd and snappy are optional native add-ons of the driver. Requesting a
 * compressor that is not installed makes the first command the server
 * negotiates it for throw MongoMissingDependencyError (every query then 500s,
 * including login). zlib ships with Node, so it is always safe.
 */
const OPTIONAL_COMPRESSORS = { zstd: "@mongodb-js/zstd", snappy: "snappy" };
const COMPRESSORS = [
  ...Object.entries(OPTIONAL_COMPRESSORS)
    .filter(([, mod]) => {
      try {
        require.resolve(mod);
        return true;
      } catch {
        return false;
      }
    })
    .map(([name]) => name),
  "zlib",
];

const MONGOOSE_OPTS = {
  serverApi: {
    version: "1",
    strict: true,
    deprecationErrors: true,
  },
  maxPoolSize: intFromEnv("MONGO_MAX_POOL_SIZE", DEFAULT_MAX_POOL),
  minPoolSize: intFromEnv("MONGO_MIN_POOL_SIZE", DEFAULT_MIN_POOL),
  maxIdleTimeMS: intFromEnv("MONGO_MAX_IDLE_MS", 30000),
  // Fail a starved request in 5s rather than letting it hold a socket and an
  // event-loop slot indefinitely.
  waitQueueTimeoutMS: intFromEnv("MONGO_WAIT_QUEUE_TIMEOUT_MS", 5000),
  serverSelectionTimeoutMS: intFromEnv("MONGO_SERVER_SELECTION_TIMEOUT_MS", 5000),
  socketTimeoutMS: intFromEnv("MONGO_SOCKET_TIMEOUT_MS", 45000),
  heartbeatFrequencyMS: 10000,
  // Compress the wire protocol: leaderboard and analytics reads move enough
  // documents that this measurably reduces egress cost and latency.
  compressors: COMPRESSORS,
  // Writes must be durable on a majority before we acknowledge, so a primary
  // failover cannot lose an acknowledged study session or payment record.
  writeConcern: { w: "majority" },
  retryWrites: true,
  retryReads: true,
};

/**
 * Read preference for read-heavy, non-transactional queries.
 *
 * `secondaryPreferred` routes public profiles, leaderboard rebuilds and
 * analytics to replicas, taking that CPU off the primary. It falls back to the
 * primary automatically when no secondary is available, so a single-node dev
 * deployment behaves identically.
 *
 * Do NOT use it for read-after-write: replication lag means a user could save a
 * session and then not see it. Anything the caller just wrote, plus auth,
 * entitlement and payment reads, must stay on the primary.
 */
const SECONDARY_READ = "secondaryPreferred";

/**
 * Applies the secondary read preference to a Mongoose query.
 * Usage: withSecondaryRead(User.find({...}).lean())
 */
function withSecondaryRead(query) {
  if (!query || typeof query.read !== "function") return query;
  return query.read(SECONDARY_READ);
}

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  const conn = mongoose.connection;

  conn.on("disconnected", () => {
    console.warn("[DB] MongoDB disconnected");
    // Clear the cached promise so the next call re-dials instead of awaiting a
    // promise that already resolved against a dead socket.
    connectionPromise = null;
  });

  conn.on("reconnected", () => {
    console.log("[DB] MongoDB reconnected");
  });

  conn.on("error", (err) => {
    // Without a listener, a driver-level error after the initial connect is an
    // unhandled 'error' event and crashes the process.
    console.error("[DB] MongoDB connection error:", err.message);
  });
}

const connectDB = async () => {
  attachConnectionListeners();

  // Already connected (traditional server / warm serverless instance)
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Connection attempt in-flight — await the same promise instead of opening
  // a second socket.
  if (connectionPromise) {
    return connectionPromise;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set; cannot connect to MongoDB");
  }

  try {
    connectionPromise = mongoose.connect(process.env.MONGO_URI, MONGOOSE_OPTS);
    const conn = await connectionPromise;
    console.log(
      `[DB] MongoDB connected: ${conn.connection.host} ` +
        `(pool ${MONGOOSE_OPTS.minPoolSize}-${MONGOOSE_OPTS.maxPoolSize})`,
    );
    return conn.connection;
  } catch (error) {
    // Reset so the next cold-start can try again
    connectionPromise = null;
    console.error(`[DB] Error connecting to MongoDB: ${error.message}`);

    if (process.env.NODE_ENV === "development") {
      try {
        console.log("[DB] Attempting in-memory MongoDB fallback...");
        const { MongoMemoryServer } = require("mongodb-memory-server");
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log(`[DB] In-memory MongoDB started at: ${uri}`);

        // The in-memory server is standalone, so majority write concern and the
        // replica-set read preference do not apply.
        const { writeConcern, ...standaloneOpts } = MONGOOSE_OPTS;
        connectionPromise = mongoose.connect(uri, standaloneOpts);
        const conn = await connectionPromise;
        console.log(`[DB] MongoDB connected (in-memory fallback): ${conn.connection.host}`);
        return conn.connection;
      } catch (memError) {
        connectionPromise = null;
        console.error(`[DB] Error starting in-memory DB: ${memError.message}`);
      }
    }

    // Never process.exit() in a serverless runtime: it kills the whole function
    // instance mid-flight, including concurrent requests that were fine. Throw
    // instead and let the caller decide, so /health/ready can report `degraded`
    // and the orchestrator can restart the container on its own terms.
    throw error;
  }
};

connectDB.MONGOOSE_OPTS = MONGOOSE_OPTS;
connectDB.SECONDARY_READ = SECONDARY_READ;
connectDB.withSecondaryRead = withSecondaryRead;
connectDB.isServerless = isServerless;

module.exports = connectDB;
module.exports.MONGOOSE_OPTS = MONGOOSE_OPTS;
module.exports.SECONDARY_READ = SECONDARY_READ;
module.exports.withSecondaryRead = withSecondaryRead;
