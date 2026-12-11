const express = require("express");
const router = express.Router();
const {
  authUser,
  registerUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  loginGuest,
  googleLogin,
  deleteUserAccount,
  resetUserStats,
  sendEmailOTP,
  verifyEmailOTP,
  sendVerificationOTP,
  verifyCurrentEmailOTP,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const {
  apiLimiter,
  authLimiter,
  loginAccountLimiter,
  signupLimiter,
  otpLimiter,
} = require("../middleware/rateLimitMiddleware");
const { sanitizeBody } = require("../middleware/sanitizeMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { authSchemas } = require("../validation/schemas");

router.post(
  "/register",
  signupLimiter,
  sanitizeBody(["password"]),
  validate({ body: authSchemas.register }),
  registerUser,
);
router.post(
  "/login",
  authLimiter,
  loginAccountLimiter,
  sanitizeBody(["password"]),
  validate({ body: authSchemas.login }),
  authUser,
);
router.post("/guest", signupLimiter, validate({ body: authSchemas.guest }), loginGuest);
router.post(
  "/google",
  authLimiter,
  sanitizeBody(["token"]),
  validate({ body: authSchemas.google }),
  googleLogin,
);
router.post("/logout", apiLimiter, logoutUser);
router
  .route("/profile")
  .get(protect, apiLimiter, getUserProfile)
  .put(
    protect,
    apiLimiter,
    sanitizeBody(["password", "currentPassword"]),
    validate({ body: authSchemas.profileUpdate }),
    updateUserProfile,
  )
  .delete(protect, apiLimiter, deleteUserAccount);

router.route("/profile/stats").delete(protect, apiLimiter, resetUserStats);

// Email change OTP (change to a new email address)
router.post(
  "/otp/send",
  protect,
  otpLimiter,
  sanitizeBody(),
  validate({ body: authSchemas.otpSend }),
  sendEmailOTP,
);
router.put(
  "/otp/verify",
  protect,
  otpLimiter,
  sanitizeBody(["otp"]),
  validate({ body: authSchemas.otpVerify }),
  verifyEmailOTP,
);

// Email account verification OTP (verify current email)
router.post(
  "/otp/send-verification",
  protect,
  otpLimiter,
  sendVerificationOTP,
);
router.put(
  "/otp/verify-email",
  protect,
  otpLimiter,
  sanitizeBody(["otp"]),
  validate({ body: authSchemas.otpVerify }),
  verifyCurrentEmailOTP,
);

module.exports = router;
