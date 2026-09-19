const express = require("express");
const router = express.Router();
const {
  getRooms,
  createRoom,
  getRoomById,
  closeRoom,
  updateRoomGoal,
  getRoomLeaderboard,
  getRoomMessages,
  pinRoomMessage,
} = require("../controllers/roomController");
const { protect } = require("../middleware/authMiddleware");

router.route("/").get(protect, getRooms).post(protect, createRoom);
router.route("/:id").get(protect, getRoomById).delete(protect, closeRoom);
router.patch("/:id/goal", protect, updateRoomGoal);
router.get("/:id/leaderboard", protect, getRoomLeaderboard);
router.get("/:id/messages", protect, getRoomMessages);
router.patch("/:id/messages/:messageId/pin", protect, pinRoomMessage);

module.exports = router;
