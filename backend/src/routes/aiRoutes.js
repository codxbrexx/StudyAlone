const express = require("express");
const multer = require("multer");
const { protect } = require("../middleware/authMiddleware");
const { apiLimiter, aiLimiter } = require("../middleware/rateLimitMiddleware");
const { requireEntitlement } = require("../middleware/entitlementMiddleware");
const {
  getAnalyticsSummary,
  getInsights,
  getStudyPlan,
  regenerateStudyPlan,
  getRecommendationsHandler,
  getAdaptiveTimer,
  uploadDocument,
  getDocuments,
  queryRag,
  getStudySynthesis,
  studyChat,
  getWeeklyDigest,
} = require("../controllers/aiController");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Plain reads/aggregations get the general API budget (120/min). Endpoints
// that actually invoke Gemini get the much stricter aiLimiter (10/min) per
// Feature 24's traffic-control pillar — each of those calls costs real money
// and multi-second upstream latency, so they cannot share the general budget.
router.get("/summary", protect, apiLimiter, requireEntitlement("ai.analytics"), getAnalyticsSummary);
router.get("/insights", protect, aiLimiter, getInsights);
router.get("/weekly-digest", protect, aiLimiter, getWeeklyDigest);
router.get("/study-plan", protect, apiLimiter, getStudyPlan);
router.post("/study-plan", protect, aiLimiter, requireEntitlement("ai.schedule"), regenerateStudyPlan);
router.get("/recommendations", protect, apiLimiter, getRecommendationsHandler);
router.get("/adaptive-timer", protect, apiLimiter, getAdaptiveTimer);

// RAG Routes
router.post("/documents", protect, aiLimiter, upload.single("file"), uploadDocument);
router.get("/documents", protect, apiLimiter, getDocuments);
router.post("/rag/query", protect, aiLimiter, queryRag);
router.post("/rag/synthesize", protect, aiLimiter, requireEntitlement("ai.task_breakdown"), getStudySynthesis);
router.post("/chat", protect, aiLimiter, requireEntitlement("ai.task_breakdown"), studyChat);

module.exports = router;



