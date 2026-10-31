const express = require("express");
const router = express.Router();
const {
  getPresets,
  createPreset,
  deletePreset,
} = require("../controllers/timerPresetController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
const { timerPresetBodySchema, idParamSchema } = require("../validation/schemas");

// All preset routes require authentication
router.use(protect);

router
  .route("/")
  .get(apiLimiter, getPresets)
  .post(apiLimiter, validate({ body: timerPresetBodySchema }), createPreset);

router
  .route("/:id")
  .delete(apiLimiter, validate({ params: idParamSchema }), deletePreset);

module.exports = router;

