/**
 * Atlas keep-alive: opens a short-lived connection and performs a ping plus a
 * one-document read, which counts as cluster activity and prevents the M0 free
 * tier auto-pause (30 days of inactivity). Reads only; never writes.
 *
 * Usage: MONGO_URI=... node backend/src/scripts/keepAlive.js
 */
const { MongoClient } = require("mongodb");

(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is not set");
    process.exit(2);
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 20000 });
  try {
    await client.connect();
    const db = client.db();
    await db.command({ ping: 1 });
    await db.collection("users").findOne({}, { projection: { _id: 1 } });
    console.log(`[keep-alive] OK ${new Date().toISOString()}`);
  } catch (err) {
    console.error("[keep-alive] FAILED:", err.message);
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
})();
