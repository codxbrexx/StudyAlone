const app = require('../backend/src/app');
const connectDB = require('../backend/src/config/db');

// Fire-and-forget with no .catch() means a failed cold-start connection becomes
// an unhandled promise rejection instead of a clear log line, and every request
// that lands before the retry still hits a DB call with no connection. We keep
// this async (the handler must not block on the connection promise, since a
// warm invocation should return instantly), but errors are now surfaced.
connectDB().catch((err) => {
  console.error('[api/index] Initial MongoDB connection failed:', err.message);
});

module.exports = app;
