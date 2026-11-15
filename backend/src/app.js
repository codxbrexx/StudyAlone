const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const crypto = require("crypto");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const logger = require("./utils/logger");
const eventLoopMonitor = require("./infrastructure/observability/eventLoopMonitor");
const { snapshotAll: circuitSnapshots } = require("./infrastructure/resilience/circuitBreaker");
const sentry = require("./infrastructure/observability/sentry");

// Inert unless SENTRY_DSN is set, so local dev and CI never need it.
sentry.init();

// Started at module load so the histogram has samples by the time the first
// /health/ready request arrives.
eventLoopMonitor.start();

// Initialize Domain Event Bus Subscribers (Observer Pattern)
const { registerSessionSubscribers } = require("./events/subscribers/sessionSubscribers");
registerSessionSubscribers();

// Route imports
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const workLogRoutes = require("./routes/workLogRoutes");
const spotifyRoutes = require("./routes/spotifyRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const llmRoutes = require("./routes/llmRoutes");
const seedRoutes = require("./routes/seedRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const gdprRoutes = require("./routes/gdprRoutes");
const cronRoutes = require("./routes/cronRoutes");
const aiRoutes = require("./routes/aiRoutes");
const studyProfileRoutes = require("./routes/studyProfileRoutes");
const roomRoutes = require("./routes/roomRoutes");
const xpRoutes = require("./routes/xpRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const timerPresetRoutes = require('./routes/timerPresetRoutes');
const noteRoutes = require('./routes/noteRoutes');
const tagRoutes = require('./routes/tagRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
app.set("trust proxy", 1);

// Fail closed: anything that is not explicitly development/test (including an
// unset NODE_ENV) gets production behaviour — strict CORS, HSTS, real limits.
const isProduction = !["development", "test"].includes(process.env.NODE_ENV);
const defaultDevOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const configuredOrigins = (
  process.env.FRONTEND_URLS ||
  process.env.FRONTEND_URL ||
  (isProduction ? "" : defaultDevOrigins.join(","))
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Middleware
app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  res.setHeader("X-Request-Id", req.id);
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );

  if (isProduction) {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload",
    );
  }

  logger.info("Incoming request", {
    requestId: req.id,
    method: req.method,
    path: req.path,
  });

  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Local origins are a development convenience only; with credentials
      // enabled they must not be trusted by a production API.
      const isLocalOrigin =
        !isProduction &&
        (origin?.startsWith("http://localhost:") || origin?.startsWith("http://127.0.0.1:"));

      if (!origin || !isProduction || configuredOrigins.includes(origin) || isLocalOrigin) {
        callback(null, true);
      } else {
        logger.warn(`CORS blocked request from untrusted origin: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
// Capture raw body for Razorpay webhook signature verification
// This MUST come before express.json() for the /api/payments/webhook path
app.use("/api/payments/webhook", (req, _res, next) => {
  let data = "";
  req.setEncoding("utf8");
  req.on("data", (chunk) => {
    data += chunk;
  });
  req.on("end", () => {
    req.rawBody = data;
    next();
  });
});

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/clock", workLogRoutes);
app.use("/api/spotify", spotifyRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/llm", llmRoutes);
// Demo-data seeding writes ~1k sessions to the first user and returns demo
// credentials. It must never be reachable on a production deployment.
if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
  app.use("/api/seed", seedRoutes);
}
app.use("/api/feedback", feedbackRoutes);
app.use("/api/gdpr", gdprRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/admin", require("./admin/routes/adminRoutes"));
// Cron endpoint: called by Vercel Cron in production;
// node-cron handles the same job on traditional/local servers (see server.js).
app.use("/api/cron", cronRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/study-profile", studyProfileRoutes);
app.use("/api/xp", xpRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use('/api/presets', timerPresetRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/chat', chatRoutes);

app.get(["/favicon.ico", "/favicon.png"], (req, res) => res.status(204).end());

// Shallow liveness probe (ALB / Docker / K8s)
app.get(["/health", "/api/health"], (req, res) => {
  const mongoose = require("mongoose");
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    status: "ok",
    service: "StudyAlone Core Backend",
    environment: process.env.NODE_ENV || "development",
    database: dbStatus,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    timestamp: new Date().toISOString(),
  });
});

// Public route, so the real Atlas round-trip is rate-limited to once per
// DB_PROBE_TTL_MS; callers in between get the cached result. This keeps the
// keep-alive effective without letting anyone hammer the free-tier cluster.
const DB_PROBE_TTL_MS = 60 * 1000;
let dbProbe = { at: 0, ok: false, inflight: null };

function probeDatabase() {
  if (dbProbe.inflight) return dbProbe.inflight;
  if (Date.now() - dbProbe.at < DB_PROBE_TTL_MS) return Promise.resolve(dbProbe.ok);

  dbProbe.inflight = (async () => {
    const mongoose = require("mongoose");
    try {
      if (mongoose.connection.readyState !== 1) {
        await require("./config/db")();
      }
      await mongoose.connection.db.command({ ping: 1 });
      await mongoose.connection.db.collection("users").findOne({}, { projection: { _id: 1 } });
      dbProbe.ok = true;
    } catch (err) {
      console.error("[health/db] probe failed:", err.message);
      dbProbe.ok = false;
    }
    dbProbe.at = Date.now();
    dbProbe.inflight = null;
    return dbProbe.ok;
  })();
  return dbProbe.inflight;
}

app.get(["/health/db", "/api/health/db"], async (req, res) => {
  const ok = await probeDatabase();
  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "error",
    database: ok ? "connected" : "unavailable",
    timestamp: new Date().toISOString(),
  });
});

// Deep readiness probe checking MongoDB, Redis/Cache, event loop lag and
// downstream circuit breaker state. An orchestrator should pull a node from
// rotation the moment any of these turns unhealthy, well before it starts
// timing out real requests.
app.get(["/health/ready", "/api/health/ready"], async (req, res) => {
  const mongoose = require("mongoose");
  const cache = require("./infrastructure/cache/cacheClient");
  const isDbReady = mongoose.connection.readyState === 1;
  const memUsage = process.memoryUsage();

  const [cachePing, loopSnapshot] = await Promise.all([
    cache.ping(),
    Promise.resolve(eventLoopMonitor.snapshot()),
  ]);
  eventLoopMonitor.reset();

  const loopHealthy = eventLoopMonitor.isHealthy();
  // A cache outage degrades performance (every read falls through to Mongo)
  // but the app still functions, so it lowers readiness without failing it
  // outright — unlike the database, which is a hard dependency.
  const cacheHealthy = cachePing.ok;

  const isReady = isDbReady && loopHealthy;
  const isDegraded = isReady && !cacheHealthy;

  const payload = {
    status: !isReady ? "not_ready" : isDegraded ? "degraded" : "ready",
    checks: {
      database: isDbReady ? "healthy" : "unavailable",
      cache: cache.isRedis ? "redis_cluster" : "in_memory_fallback",
      cacheReachable: cacheHealthy,
      cacheDegradedOps: cache.degradedOps,
      eventLoop: {
        healthy: loopHealthy,
        ...loopSnapshot,
      },
      memory: {
        heapUsedMB: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
        rssMB: Math.round(memUsage.rss / 1024 / 1024),
      },
      circuits: circuitSnapshots(),
    },
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };

  // 503 only for the hard failure (DB down or loop saturated) so the load
  // balancer stops routing traffic here; "degraded" still returns 200 because
  // the node can serve requests, just more slowly.
  res.status(isReady ? 200 : 503).json(payload);
});

app.get("/", (req, res) => {
  res.send("StudyAlone API is running...");
});

//error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
