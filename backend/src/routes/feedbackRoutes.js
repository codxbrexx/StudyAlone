const express = require("express");
const router = express.Router();
const { createFeedback } = require("../controllers/feedbackController");
const { validate } = require("../middleware/validateMiddleware");
const { feedbackBodySchema } = require("../validation/schemas");
const { sanitizeBody } = require("../middleware/sanitizeMiddleware");

const { optionalAuth } = require("../middleware/authMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");

router.post(
  "/",
  optionalAuth,
  apiLimiter,
  sanitizeBody(),
  validate({ body: feedbackBodySchema }),
  createFeedback,
);

module.exports = router;
