const logger = require("../utils/logger");
const sentry = require("../infrastructure/observability/sentry");

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.path}`);
  res.status(404);
  next(error);
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // The response has already started; Express's default handler must close it.
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode ||
    err.status ||
    (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;
  // Internals (stack traces, raw 5xx messages) are shown only when the
  // environment is explicitly development/test. Keying on === "production"
  // leaked them from any deploy that forgot to set NODE_ENV.
  const exposeDetails = ["development", "test"].includes(process.env.NODE_ENV);

  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found";
  }

  // Mongoose rejecting a value the request schema let through is bad input.
  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
  }

  // Upload limits are client errors, not server faults.
  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
  }

  const logMeta = {
    requestId: req.id,
    method: req.method,
    path: req.path,
    statusCode,
    message: err.message,
  };
  if (statusCode >= 500) {
    logger.error("Unhandled request error", { ...logMeta, stack: err.stack });
  } else {
    // Expected client errors (401, 404, validation, ...) are not faults and
    // must not bury real ones, nor dump a stack trace per request.
    logger.warn("Request rejected", logMeta);
  }

  // Only report server-side failures; expected 4xx client errors are noise.
  if (statusCode >= 500) {
    sentry.captureException(err, {
      requestId: req.id,
      method: req.method,
      path: req.path,
    });
  }

  // A tripped circuit breaker (Gemini/Razorpay) tells the client exactly how
  // long to wait, so it can back off instead of retrying into the same OPEN
  // window and wasting the request.
  if (err.code === "CIRCUIT_OPEN" && Number.isFinite(err.retryAfterMs)) {
    res.setHeader("Retry-After", Math.ceil(err.retryAfterMs / 1000));
  }

  res.status(statusCode).json({
    // `expose` marks a deliberately user-facing 5xx message (e.g. "AI is
    // temporarily unavailable"); everything else stays generic in production.
    message: !exposeDetails && statusCode >= 500 && err.expose !== true ? "Internal Server Error" : message,
    requestId: req.id,
    ...(exposeDetails ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
