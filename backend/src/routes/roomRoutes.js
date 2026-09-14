const express = require("express");
const router = express.Router();
const {
  getRooms,
  createRoom,
  getRoomById,
  closeRoom,
  updateRoomGoal,
  getRoomLeaderboard,
} = require("../controllers/roomController");
const { protect } = require("../middleware/authMiddleware");

router.route("/").get(protect, getRooms).post(protect, createRoom);
router.route("/:id").get(protect, getRoomById).delete(protect, closeRoom);
router.patch("/:id/goal", protect, updateRoomGoal);
router.get("/:id/leaderboard", protect, getRoomLeaderboard);

module.exports = router;
