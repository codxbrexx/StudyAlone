const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

// Cookie first, Authorization: Bearer header as fallback.
const extractToken = (req) => {
  if (req.cookies?.jwt) return req.cookies.jwt;
  const header = req.headers.authorization;
  return header && header.startsWith("Bearer") ? header.split(" ")[1] : undefined;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.userId).select("-password");

      if (!req.user) {
        res.status(401);
        throw new Error("Not authorized, user no longer exists");
      }

      next();
    } catch (error) {
      if (res.statusCode !== 401) {
        res.status(401);
      }
      // Re-throw our own specific errors verbatim; replace JWT library errors
      // with a generic message so we don't leak JWT internals to the client.
      if (
        error.message === "Not authorized, user no longer exists" ||
        error.message === "Not authorized, token failed"
      ) {
        throw error;
      }
      throw new Error("Not authorized, token failed");
    }
  } else {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId).select("-password");
    } catch (e) {
      // Ignore token failure for optional auth
    }
  }
  next();
});

module.exports = { protect, optionalAuth };
