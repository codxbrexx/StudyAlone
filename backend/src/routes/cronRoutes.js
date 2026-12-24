const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const ErrorLog = require("../models/ErrorLog");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");

/**
 * Sweep expired subscriptions
 * Downgrades users whose paid plan period (plus/pro) has passed.
 */
async function sweepExpiredSubscriptions() {
  const now = new Date();
  const result = await User.updateMany(
    {
      "subscription.plan": { $in: ["plus", "pro"] },
      "subscription.currentPeriodEnd": { $ne: null, $lt: now },
    },
    {
      $set: {
        "subscription.plan": "free",
        "subscription.status": "expired",
      },
    }
  );
  return result.modifiedCount || 0;
}

/**
 * POST /api/cron/cleanup
 *
 * Vercel Cron Job endpoint — replaces the node-cron schedule that cannot
 * run on a serverless platform.
 *
 * Vercel calls this route automatically at the schedule defined in
 * vercel.json ("crons" field) — daily at 02:00 UTC.
 *
 * System error logs older than 90 days are pruned, and audit logs older than 90 days are archived.
 * Expired paid subscriptions are swept and downgraded to free tier (OT-5).
 * User sessions, focus time, and user-generated data are NEVER deleted.
 */
router.post("/cleanup", async (req, res) => {
  // Auth guard. Vercel Cron sends `Authorization: Bearer $CRON_SECRET`, so the
  // secret is mandatory in production. The old fallback trusted the
  // `x-vercel-id` header, which any client can send.
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    if (process.env.NODE_ENV === "production") {
      return res
        .status(401)
        .json({ message: "CRON_SECRET is not configured. Set it in your deployment environment." });
    }
  } else {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const expected = Buffer.from(cronSecret);
    const provided = Buffer.from(token);

    if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  }

  // Cleanup logic
  console.log("[Cron] Starting automated system log cleanup & subscription sweep…");

  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const results = {};

  try {
    // Delete error logs older than 90 days
    const deletedErrors = await ErrorLog.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
    });
    results.deletedErrorLogs = deletedErrors.deletedCount;
    console.log(`  ✓ Deleted ${deletedErrors.deletedCount} old error logs`);
  } catch (err) {
    console.error("  ✗ ErrorLog cleanup failed:", err.message);
    results.errorLogError = err.message;
  }

  try {
    // Archive audit logs older than 90 days
    const archivedAudits = await AuditLog.updateMany(
      { createdAt: { $lt: ninetyDaysAgo }, archived: false },
      { archived: true },
    );
    results.archivedAuditLogs = archivedAudits.modifiedCount;
    console.log(
      `  ✓ Archived ${archivedAudits.modifiedCount} old audit logs`,
    );
  } catch (err) {
    console.error("  ✗ AuditLog archival failed:", err.message);
    results.auditLogError = err.message;
  }

  try {
    // Sweep expired subscriptions (OT-5)
    const downgradedCount = await sweepExpiredSubscriptions();
    results.expiredSubscriptionsDowngraded = downgradedCount;
    console.log(
      `  ✓ Downgraded ${downgradedCount} expired subscriptions to free tier`,
    );
  } catch (err) {
    console.error("  ✗ Subscription sweep failed:", err.message);
    results.subscriptionSweepError = err.message;
  }

  console.log("[Cron] Maintenance complete:", results);

  const hasErrors = results.errorLogError || results.auditLogError || results.subscriptionSweepError;
  return res.status(hasErrors ? 207 : 200).json({
    success: !hasErrors,
    timestamp: new Date().toISOString(),
    results,
  });
});

router.sweepExpiredSubscriptions = sweepExpiredSubscriptions;
module.exports = router;
