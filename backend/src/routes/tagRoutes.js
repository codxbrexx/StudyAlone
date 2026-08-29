const express = require("express");
const router = express.Router();
const {
  getTags,
  createTag,
  deleteTag,
} = require("../controllers/tagController");
const { optionalAuth } = require("../middleware/authMiddleware");

// Allow guest / fallback users as well as authenticated users
router.use(optionalAuth);

router.route("/").get(getTags).post(createTag);
router.route("/:id").delete(deleteTag);

module.exports = router;
