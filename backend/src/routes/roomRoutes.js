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
const { validate } = require("../middleware/validateMiddleware");
const { apiLimiter } = require("../middleware/rateLimitMiddleware");
const {
  roomBodySchema,
  roomGoalBodySchema,
  roomIdOrSlugParamSchema,
  roomPinMessageParamSchema,
} = require("../validation/schemas");

router
  .route("/")
  .get(protect, apiLimiter, getRooms)
  .post(protect, apiLimiter, validate({ body: roomBodySchema }), createRoom);

router
  .route("/:id")
  .get(protect, apiLimiter, validate({ params: roomIdOrSlugParamSchema }), getRoomById)
  .delete(protect, apiLimiter, validate({ params: roomIdOrSlugParamSchema }), closeRoom);

router.patch(
  "/:id/goal",
  protect,
  apiLimiter,
  validate({ params: roomIdOrSlugParamSchema, body: roomGoalBodySchema }),
  updateRoomGoal
);

router.get(
  "/:id/leaderboard",
  protect,
  apiLimiter,
  validate({ params: roomIdOrSlugParamSchema }),
  getRoomLeaderboard
);

router.get(
  "/:id/messages",
  protect,
  apiLimiter,
  validate({ params: roomIdOrSlugParamSchema }),
  getRoomMessages
);

router.patch(
  "/:id/messages/:messageId/pin",
  protect,
  apiLimiter,
  validate({ params: roomPinMessageParamSchema }),
  pinRoomMessage
);

module.exports = router;

