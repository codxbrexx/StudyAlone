const logger = require("../utils/logger");
const sentry = require("../infrastructure/observability/sentry");

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.path}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode =
    err.statusCode ||
    err.status ||
    (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;
  const isProduction = process.env.NODE_ENV === "production";

  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found";
  }

  logger.error("Unhandled request error", {
    requestId: req.id,
    method: req.method,
    path: req.path,
    statusCode,
    message: err.message,
    stack: err.stack,
  });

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
    message:
      isProduction && statusCode >= 500 ? "Internal Server Error" : message,
    requestId: req.id,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
