const express = require("express");
const multer = require("multer");
const { protect } = require("../middleware/authMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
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

// All AI routes require authentication + rate limiting
router.get("/summary", protect, apiLimiter, requireEntitlement("ai.analytics"), getAnalyticsSummary);
router.get("/insights", protect, apiLimiter, getInsights);
router.get("/weekly-digest", protect, apiLimiter, getWeeklyDigest);
router.get("/study-plan", protect, apiLimiter, getStudyPlan);
router.post("/study-plan", protect, apiLimiter, requireEntitlement("ai.schedule"), regenerateStudyPlan);
router.get("/recommendations", protect, apiLimiter, getRecommendationsHandler);
router.get("/adaptive-timer", protect, apiLimiter, getAdaptiveTimer);

// RAG Routes
router.post("/documents", protect, apiLimiter, upload.single("file"), uploadDocument);
router.get("/documents", protect, apiLimiter, getDocuments);
router.post("/rag/query", protect, apiLimiter, queryRag);
router.post("/rag/synthesize", protect, apiLimiter, requireEntitlement("ai.task_breakdown"), getStudySynthesis);
router.post("/chat", protect, apiLimiter, requireEntitlement("ai.task_breakdown"), studyChat);

module.exports = router;



