require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/db");
const { validateEnv } = require("./config/env");
const startCleanupJob = require("./scripts/cleanupOldData");
const logger = require("./utils/logger");
const sentry = require("./infrastructure/observability/sentry");

const http = require("http");
const initSocketServer = require("./sockets");

const env = validateEnv();
process.env.NODE_ENV = env.NODE_ENV; // make the validated/defaulted value the one everything reads
const PORT = env.PORT;

let server;
let io;

const startServer = async () => {
  try {
    await connectDB();
    const httpServer = http.createServer(app);
    io = initSocketServer(httpServer);
    app.set("io", io); // closeRoom reads it to tell participants the timer stopped

    httpServer.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`[Error] Port ${PORT} is already in use. Cleaned up process.`);
      } else {
        console.error("[Error] Server error:", error);
      }
    });

    server = httpServer.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
      );

      if (!process.env.VERCEL) {
        startCleanupJob();
      } else {
        console.log(
          "[Cleanup] Running on Vercel — cron handled by Vercel Cron (POST /api/cron/cleanup)",
        );
      }
    });
  } catch (error) {
    console.error("Failed to connect to DB, server not started:", error);
    process.exit(1);
  }
};

// Graceful shutdown helper
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  if (server) {
    server.close(() => {
      logger.info("HTTP server closed.");
      mongoose.connection
        .close(false)
        .then(() => {
          logger.info("MongoDB connection closed.");
          process.exit(0);
        })
        .catch((err) => {
          logger.error("Error during MongoDB disconnection:", err);
          process.exit(1);
        });
    });
  } else {
    mongoose.connection
      .close(false)
      .then(() => {
        logger.info("MongoDB connection closed.");
        process.exit(0);
      })
      .catch((err) => {
        logger.error("Error during MongoDB disconnection:", err);
        process.exit(1);
      });
  }
};

// Listen for termination signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Sentry's own uncaughtException/unhandledRejection integrations (registered by
// sentry.init() in app.js, loaded above) already report these — we only log and
// shut down here. Close the server and flush Sentry concurrently rather than
// sequentially, so a slow flush doesn't hold the port open after a fatal error.
const shutdownAfterFatalError = () => {
  const closeChain = server
    ? new Promise((resolve) => {
        server.close(() => {
          mongoose.connection.close(false).finally(resolve);
        });
      })
    : Promise.resolve();

  Promise.allSettled([sentry.flush(), closeChain]).finally(() => {
    process.exit(1);
  });
};

// Handle uncaught exceptions and unhandled rejections to prevent silent crashes
process.on("uncaughtException", (error) => {
  logger.error("UNCAUGHT EXCEPTION: Process terminating...", {
    error: error.message,
    stack: error.stack,
  });
  shutdownAfterFatalError();
});

process.on("unhandledRejection", (reason) => {
  logger.error("UNHANDLED REJECTION: Process terminating...", {
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
  shutdownAfterFatalError();
});

startServer();

module.exports = app;
