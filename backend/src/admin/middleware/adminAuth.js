const asyncHandler = require("express-async-handler");
const { authenticateRequest, AuthError } = require("../../middleware/authMiddleware");

/**
 * Admin gate. Authentication goes through the same code path as every other
 * route (revocation via tokenVersion, banned/suspended accounts, Firebase
 * tokens) and then requires the `admin` role, which is always read from the
 * database, never from the token.
 */
const protectAdmin = asyncHandler(async (req, res, next) => {
  try {
    const user = await authenticateRequest(req);

    if (user.role !== "admin") {
      throw new AuthError("Access denied. Admin privileges required.", 403);
    }

    req.user = user;
  } catch (err) {
    if (err instanceof AuthError) res.status(err.status);
    throw err;
  }
  next();
});

module.exports = { protectAdmin };
