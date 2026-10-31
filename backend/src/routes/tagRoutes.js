const express = require("express");
const router = express.Router();
const {
  getTags,
  createTag,
  deleteTag,
} = require("../controllers/tagController");
const { optionalAuth } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
const { tagBodySchema, idParamSchema } = require("../validation/schemas");

// Allow guest / fallback users as well as authenticated users
router.use(optionalAuth);

router
  .route("/")
  .get(apiLimiter, getTags)
  .post(apiLimiter, validate({ body: tagBodySchema }), createTag);

router
  .route("/:id")
  .delete(apiLimiter, validate({ params: idParamSchema }), deleteTag);

module.exports = router;

