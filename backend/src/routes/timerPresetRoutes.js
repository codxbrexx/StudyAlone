const express = require("express");
const router = express.Router();
const {
  getPresets,
  createPreset,
  deletePreset,
} = require("../controllers/timerPresetController");
const { protect } = require("../middleware/authMiddleware");

// All preset routes require authentication
router.use(protect);

router.route("/").get(getPresets).post(createPreset);
router.route("/:id").delete(deletePreset);

module.exports = router;
