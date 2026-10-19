const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { auth: firebaseAuth, isFirebaseConfigured } = require("../config/firebase");

// Cookie first, Authorization: Bearer header as fallback.
const extractToken = (req) => {
  if (req.cookies?.jwt) return req.cookies.jwt;
  const header = req.headers.authorization;
  return header && header.startsWith("Bearer") ? header.split(" ")[1] : undefined;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }

  // 1. Dual-Auth Bridge: Try Firebase ID token verification if configured
  if (isFirebaseConfigured && firebaseAuth) {
    try {
      const decodedFirebase = await firebaseAuth.verifyIdToken(token);
      if (decodedFirebase && decodedFirebase.uid) {
        let user = await User.findOne({
          $or: [
            { firebaseUid: decodedFirebase.uid },
            { email: decodedFirebase.email },
          ],
        }).select("-password");

        // Link firebaseUid if found by email
        if (user && !user.firebaseUid) {
          user.firebaseUid = decodedFirebase.uid;
          await user.save();
        }

        if (user) {
          req.user = user;
          return next();
        }
      }
    } catch (firebaseErr) {
      // Token was not a Firebase token or was invalid; fall through to JWT
    }
  }

  // 2. Standard JWT verification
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
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (token) {
    if (isFirebaseConfigured && firebaseAuth) {
      try {
        const decodedFirebase = await firebaseAuth.verifyIdToken(token);
        if (decodedFirebase && decodedFirebase.uid) {
          const user = await User.findOne({
            $or: [
              { firebaseUid: decodedFirebase.uid },
              { email: decodedFirebase.email },
            ],
          }).select("-password");
          if (user) {
            req.user = user;
            return next();
          }
        }
      } catch (e) {
        // Fall through
      }
    }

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

