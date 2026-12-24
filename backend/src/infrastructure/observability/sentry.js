const Sentry = require("@sentry/node");
const logger = require("../../utils/logger");

let initialized = false;

// Exported so tests can exercise the scrubbing logic directly, without a live
// Sentry client. Strips request bodies, cookies, auth-bearing headers, and
// query strings before anything leaves the process.
const scrubEvent = (event) => {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    delete event.request.query_string;
    if (event.request.url) {
      event.request.url = event.request.url.split("?")[0];
    }
    if (event.request.headers) {
      delete event.request.headers.authorization;
      delete event.request.headers.cookie;
      delete event.request.headers["x-room-invite-code"];
    }
  }
  return event;
};

// Backstop for the console/http breadcrumbs Sentry's default integrations
// record from logger/request activity: strip any query string a breadcrumb's
// message or url-ish data fields carry, so a future log line that forgets to
// use req.path can't leak a token through Sentry anyway.
const stripQuery = (value) =>
  typeof value === "string" ? value.replace(/\?[^\s"]*/g, "") : value;

const scrubBreadcrumb = (breadcrumb) => {
  if (breadcrumb.message) {
    breadcrumb.message = stripQuery(breadcrumb.message);
  }
  if (breadcrumb.data) {
    for (const key of ["url", "to", "from"]) {
      if (breadcrumb.data[key]) {
        breadcrumb.data[key] = stripQuery(breadcrumb.data[key]);
      }
    }
    // Console breadcrumbs carry the raw log line here as well as in `message`.
    if (Array.isArray(breadcrumb.data.arguments)) {
      breadcrumb.data.arguments = breadcrumb.data.arguments.map(stripQuery);
    }
  }
  return breadcrumb;
};

// Inert without SENTRY_DSN: local dev and tests never talk to Sentry.
const init = () => {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn || initialized) {
    return;
  }

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || "development",
    sendDefaultPii: false,
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  });

  initialized = true;
};

const isEnabled = () => initialized;

const captureException = (error, context) => {
  if (!initialized) {
    return;
  }
  Sentry.captureException(error, context ? { extra: context } : undefined);
};

// Give the Sentry transport a brief window to flush before a fatal-error
// process.exit() tears the event loop down mid-send.
const flush = (timeoutMs = 2000) => {
  if (!initialized) {
    return Promise.resolve();
  }
  return Sentry.flush(timeoutMs).catch((err) => {
    logger.warn("Sentry flush failed", { error: err.message });
  });
};

module.exports = { init, isEnabled, captureException, flush, scrubEvent, scrubBreadcrumb };
