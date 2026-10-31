const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const { auth: firebaseAuth, isFirebaseConfigured } = require("../config/firebase");
const userRepository = require("../infrastructure/firestore/userRepository");

const logger = require("../utils/logger");

const OTP_EXPIRY_MS = 10 * 60 * 1000;        // 10 minutes
const OTP_ATTEMPT_WINDOW_MS = 60 * 60 * 1000; // 1 hour window for attempt count
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;     // 60 seconds cooldown between sends
const MAX_OTP_ATTEMPTS = 3;

/**
 * Check and apply weekly coin reset: If a user has used coins (balance < 10)
 * and a week has passed, replenish coins back to 10.
 */
const checkWeeklyCoinReset = async (user) => {
  if (!user) return false;
  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const now = new Date();
  const lastReset = user.lastCoinResetDate ? new Date(user.lastCoinResetDate) : null;
  let modified = false;

  if (!lastReset || (now.getTime() - lastReset.getTime() >= ONE_WEEK_MS)) {
    if ((user.points ?? 0) < 10) {
      user.points = 10;
      modified = true;
    }
    user.lastCoinResetDate = now;
    modified = true;
  } else if (user.points === undefined || user.points === null) {
    user.points = 10;
    user.lastCoinResetDate = now;
    modified = true;
  }

  if (modified) {
    await user.save();
  }
  return modified;
};

// @desc    Auth user/set token
// @route   POST /api/auth/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const tStart = Date.now();
  const { email, password } = req.body;

  const tDb = Date.now();
  const user = await User.findOne({ email });
  const dbMs = Date.now() - tDb;

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  // Check if account is banned or suspended
  if (user.status === "banned") {
    res.status(403);
    throw new Error("Your account has been banned. Please contact support.");
  }

  if (user.status === "suspended") {
    res.status(403);
    throw new Error("Your account has been suspended. Please contact support.");
  }

  await checkWeeklyCoinReset(user);
  const authToken = generateToken(res, user._id, req);
  logger.info(`[PERF:auth] authUser completed in ${Date.now() - tStart}ms (dbFind: ${dbMs}ms)`);

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    picture: user.picture,
    bio: user.bio || "",
    country: user.country || user.countryFlag || "Select your country...",
    role: user.role,
    settings: user.settings,
    points: user.points ?? 10,
    giftsCount: user.giftsCount || (user.receivedGifts?.length || 0),
    receivedGifts: user.receivedGifts || [],
    lastCoinResetDate: user.lastCoinResetDate,
    badges: user.badges,
    currentStreak: Math.max(1, user.currentStreak || 1),
    longestStreak: Math.max(1, user.longestStreak || 1),
    emailVerified: user.emailVerified || false,
    subscription: user.subscription || { plan: "free", status: "active" },
    isGuest: user.isGuest || false,
    xp: user.xp,
    equippedFrame: user.equippedFrame,
    token: authToken,
  });
});

// @desc    Register a guest user
// @route   POST /api/auth/guest
// @access  Public
const loginGuest = asyncHandler(async (req, res) => {
  let user;

  if (
    req.body &&
    req.body.guestId &&
    req.body.guestId.match(/^[0-9a-fA-F]{24}$/)
  ) {
    try {
      user = await User.findById(req.body.guestId);
    } catch (e) {}
  }

  // If no user found (or no ID provided), create new one
  if (!user) {
    const guestId = require("crypto").randomBytes(4).toString("hex");
    const name = `Guest ${guestId}`;
    const email = `guest_${guestId}_${Date.now()}@temp.StudyAlone`;
    const password = require("crypto").randomBytes(10).toString("hex");

    user = await User.create({
      name,
      email,
      password,
      isGuest: true,
      currentStreak: 1,
      longestStreak: 1,
      lastFocusDate: new Date(),
    });
  }

  await checkWeeklyCoinReset(user);
  const authToken = generateToken(res, user._id, req);

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    picture: user.picture,
    role: user.role,
    settings: user.settings,
    points: user.points ?? 10,
    giftsCount: user.giftsCount || (user.receivedGifts?.length || 0),
    receivedGifts: user.receivedGifts || [],
    lastCoinResetDate: user.lastCoinResetDate,
    badges: user.badges,
    currentStreak: Math.max(1, user.currentStreak || 1),
    longestStreak: Math.max(1, user.longestStreak || 1),
    emailVerified: false,
    subscription: user.subscription || { plan: "free", status: "active" },
    isGuest: true,
    xp: user.xp,
    equippedFrame: user.equippedFrame,
    token: authToken,
  });
});

let cachedFirebaseCerts = null;
let certsExpiry = 0;

const getFirebasePublicCerts = async () => {
  const now = Date.now();
  if (cachedFirebaseCerts && now < certsExpiry) {
    return cachedFirebaseCerts;
  }
  const res = await axios.get(
    "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com",
    { timeout: 5000 }
  );
  cachedFirebaseCerts = res.data;
  certsExpiry = now + 3600 * 1000;
  return cachedFirebaseCerts;
};

const verifyFirebaseTokenPublic = async (token) => {
  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || !decoded.header || !decoded.header.kid) {
    throw new Error("Invalid Firebase token header");
  }
  const certs = await getFirebasePublicCerts();
  const cert = certs[decoded.header.kid];
  if (!cert) {
    throw new Error(`Public certificate not found for key ID ${decoded.header.kid}`);
  }
  const expectedProjectId = process.env.FIREBASE_PROJECT_ID || "studyalone";
  const verified = jwt.verify(token, cert, {
    algorithms: ["RS256"],
    issuer: `https://securetoken.google.com/${expectedProjectId}`,
    audience: expectedProjectId,
  });

  return {
    name: verified.name || verified.email?.split("@")[0] || "Student",
    email: verified.email,
    picture: verified.picture,
    firebaseUid: verified.sub,
    googleId: verified.firebase?.identities?.["google.com"]?.[0] || verified.sub,
  };
};

const verifyGoogleOrFirebaseToken = async ({ token, googleToken, firebaseToken }) => {
  const candidates = [googleToken, token, firebaseToken].filter(Boolean);
  let lastError = null;

  for (const candidate of candidates) {
    let decoded = null;
    try {
      decoded = jwt.decode(candidate, { complete: true });
    } catch {}

    const isFirebase = decoded?.payload?.iss?.includes("securetoken.google.com");

    // Strategy 1: Firebase ID Token
    if (isFirebase) {
      if (isFirebaseConfigured && firebaseAuth) {
        try {
          const decodedFirebase = await firebaseAuth.verifyIdToken(candidate);
          if (decodedFirebase && decodedFirebase.email) {
            return {
              name: decodedFirebase.name || decodedFirebase.email.split("@")[0],
              email: decodedFirebase.email,
              picture: decodedFirebase.picture,
              firebaseUid: decodedFirebase.uid,
              googleId: decodedFirebase.firebase?.identities?.["google.com"]?.[0] || decodedFirebase.uid,
            };
          }
        } catch (err) {
          logger.warn(`Firebase Admin verifyIdToken fallback: ${err.message}`);
        }
      }

      try {
        const publicVerified = await verifyFirebaseTokenPublic(candidate);
        if (publicVerified.email) {
          return publicVerified;
        }
      } catch (err) {
        lastError = err;
        logger.warn(`Public Firebase token verification fallback: ${err.message}`);
      }
    }

    // Strategy 2: Google OAuth token via OAuth2Client
    try {
      const ticket = await client.verifyIdToken({
        idToken: candidate,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (payload && payload.email) {
        return {
          name: payload.name,
          email: payload.email,
          picture: payload.picture,
          googleId: payload.sub,
          firebaseUid: null,
        };
      }
    } catch (err) {
      lastError = err;
    }

    // Strategy 3: Try public Firebase verification if not flagged as isFirebase
    if (!isFirebase) {
      try {
        const publicVerified = await verifyFirebaseTokenPublic(candidate);
        if (publicVerified.email) {
          return publicVerified;
        }
      } catch (err) {
        lastError = err;
      }
    }
  }

  throw lastError || new Error("Unable to verify Google or Firebase authentication token.");
};

// @desc    Login with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
  const { token, googleToken, firebaseToken } = req.body;

  if (!token && !googleToken && !firebaseToken) {
    res.status(400);
    throw new Error("No Google authentication token was provided.");
  }

  try {
    const { name, email, picture, googleId, firebaseUid } = await verifyGoogleOrFirebaseToken({
      token,
      googleToken,
      firebaseToken,
    });

    let user = await User.findOne({ email });

    if (user) {
      // Check if account is banned or suspended
      if (user.status === "banned") {
        res.status(403);
        throw new Error("Your account has been banned. Please contact support.");
      }
      if (user.status === "suspended") {
        res.status(403);
        throw new Error("Your account has been suspended. Please contact support.");
      }

      // Update googleId and picture if not set
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (firebaseUid && !user.firebaseUid) {
        user.firebaseUid = firebaseUid;
      }
      if (!user.picture) {
        user.picture = picture;
      }
      // Google-verified accounts are always email-verified
      if (!user.emailVerified) {
        user.emailVerified = true;
      }
      await user.save();
    } else {
      // User does not exist, create a new one
      const randomPassword = require("crypto").randomBytes(16).toString("hex");
      user = await User.create({
        name,
        email,
        password: randomPassword,
        googleId: googleId,
        firebaseUid: firebaseUid || null,
        picture: picture,
        emailVerified: true, // Google already verified the email
        currentStreak: 1,
        longestStreak: 1,
        lastFocusDate: new Date(),
      });
    }

    if (isFirebaseConfigured) {
      userRepository
        .createUser({
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          picture: user.picture,
          firebaseUid: user.firebaseUid,
          role: user.role,
          points: user.points,
          xp: user.xp,
        })
        .catch((err) => console.warn("[FirestoreSync] User sync failed:", err.message));
    }

    const authToken = generateToken(res, user._id, req);

    await checkWeeklyCoinReset(user);
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      bio: user.bio || "",
      country: user.country || user.countryFlag || "Select your country...",
      role: user.role,
      settings: user.settings,
      points: user.points ?? 10,
      giftsCount: user.giftsCount || (user.receivedGifts?.length || 0),
      receivedGifts: user.receivedGifts || [],
      lastCoinResetDate: user.lastCoinResetDate,
      badges: user.badges,
      currentStreak: Math.max(1, user.currentStreak || 1),
      longestStreak: Math.max(1, user.longestStreak || 1),
      emailVerified: user.emailVerified,
      subscription: user.subscription || { plan: "free", status: "active" },
      isGuest: user.isGuest || false,
      xp: user.xp,
      equippedFrame: user.equippedFrame,
      token: authToken,
    });
  } catch (error) {
    // Re-throw errors we've already set status for (banned/suspended)
    if (res.statusCode === 403) {
      throw error;
    }
    console.error("Google authentication error:", error.message || error);
    res.status(401);
    throw new Error(
      process.env.NODE_ENV === "development"
        ? `Google authentication failed: ${error.message || "Invalid token"}`
        : "Google authentication failed. Please try again."
    );
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please provide name, email, and password");
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error("User already exists");
  }

  const now = new Date();
  const user = await User.create({
    name,
    email,
    password,
    currentStreak: 1,
    longestStreak: 1,
    lastFocusDate: now,
    emailVerified: false,
    subscription: {
      plan: "free",
      status: "active",
    },
  });

  if (user) {
    // Send verification OTP asynchronously (don't block registration)
    _sendVerificationEmailAsync(user).catch((err) =>
      console.error("Failed to send verification email:", err.message)
    );

    if (isFirebaseConfigured) {
      userRepository
        .createUser({
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          points: user.points,
          xp: user.xp,
        })
        .catch((err) => console.warn("[FirestoreSync] Register user sync failed:", err.message));
    }

    const authToken = generateToken(res, user._id, req);
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      role: user.role,
      settings: user.settings,
      points: user.points,
      badges: user.badges,
      currentStreak: Math.max(1, user.currentStreak || 1),
      longestStreak: Math.max(1, user.longestStreak || 1),
      emailVerified: user.emailVerified,
      subscription: user.subscription,
      isGuest: false,
      xp: user.xp,
      equippedFrame: user.equippedFrame,
      token: authToken,
    });
  } else {
    res.status(400);
    throw new Error("Invalid user data");
  }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";
  const isLocal =
    (req.get("host") || "").includes("localhost") ||
    (req.get("host") || "").includes("127.0.0.1") ||
    (req.get("origin") || "").includes("localhost") ||
    (req.get("origin") || "").includes("127.0.0.1");

  res.cookie("jwt", "", {
    httpOnly: true,
    secure: isProduction && !isLocal,
    sameSite: isProduction && !isLocal ? "none" : "lax",
    expires: new Date(0),
  });
  res.status(200).json({ message: "User logged out" });
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  // Re-fetch to get fresh data including emailVerified & subscription
  const user = await User.findById(req.user._id).select(
    "+emailVerified"
  );
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await checkWeeklyCoinReset(user);

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    picture: user.picture,
    bio: user.bio || "",
    country: user.country || user.countryFlag || "Select your country...",
    role: user.role,
    settings: user.settings,
    points: user.points ?? 10,
    giftsCount: user.giftsCount || (user.receivedGifts?.length || 0),
    receivedGifts: user.receivedGifts || [],
    lastCoinResetDate: user.lastCoinResetDate,
    badges: user.badges,
    currentStreak: Math.max(1, user.currentStreak || 1),
    longestStreak: Math.max(1, user.longestStreak || 1),
    emailVerified: user.emailVerified || false,
    subscription: user.subscription || { plan: "free", status: "active" },
    isGuest: user.isGuest || false,
    xp: user.xp,
    equippedFrame: user.equippedFrame,
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    if (req.body.picture !== undefined) {
      user.picture = req.body.picture;
    }

    if (req.body.bio !== undefined) {
      user.bio = req.body.bio;
    }

    if (req.body.country !== undefined) {
      user.country = req.body.country;
    }

    if (req.body.password) {
      user.password = req.body.password;
    }

    // Explicitly handle settings update
    if (req.body.settings) {
      const newSettings = {
        ...(user.settings ? (user.settings.toObject ? user.settings.toObject() : user.settings) : {}),
        ...req.body.settings,
      };
      user.settings = newSettings;
    }

    const updatedUser = await user.save();

    if (isFirebaseConfigured) {
      userRepository
        .updateUser(updatedUser._id.toString(), {
          name: updatedUser.name,
          email: updatedUser.email,
          picture: updatedUser.picture,
          bio: updatedUser.bio,
          country: updatedUser.country,
          settings: updatedUser.settings,
        })
        .catch((err) => console.warn("[FirestoreSync] Update user sync failed:", err.message));
    }

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      picture: updatedUser.picture,
      bio: updatedUser.bio,
      country: updatedUser.country,
      role: updatedUser.role,
      isGuest: updatedUser.isGuest,
      settings: updatedUser.settings,
      points: updatedUser.points,
      badges: updatedUser.badges,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

// @desc    Delete user account
// @route   DELETE /api/auth/profile
// @access  Private
const deleteUserAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    // Delete associated data if necessary (e.g. sessions, tasks, history)
    // For now, we rely on cascading deletes or manual cleanup if models have references.
    // Since we don't have explicit cascading set up in Mongoose schemas for everything,
    // we assume simpler deletion for now or future enhancement.

    await User.deleteOne({ _id: user._id });

    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    res.status(200).json({ message: "User deleted successfully" });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

// @desc    Reset user stats (history, points, badges)
// @route   DELETE /api/auth/profile/stats
// @access  Private
const resetUserStats = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    // Reset User Fields
    user.points = 0;
    user.badges = [];
    // Potentially other stats if stored on user model
    await user.save();

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      settings: user.settings,
      points: 0,
      badges: [],
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

// @desc    Send Email OTP
// @route   POST /api/auth/otp/send
// @access  Private
const sendEmailOTP = asyncHandler(async (req, res) => {
  const { newEmail } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!newEmail) {
    res.status(400);
    throw new Error("New email is required");
  }

  // Check if email already taken
  const emailExists = await User.findOne({ email: newEmail });
  if (emailExists) {
    res.status(400);
    throw new Error("Email already in use");
  }

  // Generate 6 digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpHash = await bcrypt.hash(otp, 10);
  const now = new Date();

  user.emailOTP = otpHash;
  user.emailOTPExpires = new Date(now.getTime() + OTP_EXPIRY_MS);
  user.emailOTPAttempts = 0;
  user.emailOTPAttemptWindowStartedAt = now;
  user.newEmail = newEmail;

  await user.save();

  // Send OTP Email using sendEmail utility
  await sendEmail({
    to: newEmail,
    subject: "StudyAlone - Email Verification OTP",
    text: `Hello ${user.name},\n\nYour 6-digit verification code to update your StudyAlone email is: ${otp}\n\nThis code will expire in 10 minutes. If you did not request this change, please secure your account immediately.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded-lg: 12px;">
        <h2 style="color: #6366f1; margin-bottom: 8px;">StudyAlone Email Verification</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>You requested to update your email address. Use the 6-digit verification code below to verify this change:</p>
        <div style="background-color: #f1f5f9; padding: 16px; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #1e293b; margin: 20px 0;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #64748b;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `,
  });

  res
    .status(200)
    .json({ message: "OTP sent to new email address" });
});

// @desc    Verify Email OTP
// @route   PUT /api/auth/otp/verify
// @access  Private
const verifyEmailOTP = asyncHandler(async (req, res) => {
  const { otp } = req.body;
  const user = await User.findById(req.user._id).select(
    "+emailOTP +emailOTPExpires +emailOTPAttempts +emailOTPAttemptWindowStartedAt +newEmail",
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!user.emailOTP || !user.emailOTPExpires || !user.newEmail) {
    res.status(400);
    throw new Error("No OTP requested");
  }

  const now = Date.now();
  const attemptWindowStartedAt = user.emailOTPAttemptWindowStartedAt
    ? new Date(user.emailOTPAttemptWindowStartedAt).getTime()
    : now;

  if (now - attemptWindowStartedAt >= OTP_ATTEMPT_WINDOW_MS) {
    user.emailOTPAttempts = 0;
    user.emailOTPAttemptWindowStartedAt = new Date(now);
  }

  if ((user.emailOTPAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    res.status(429);
    throw new Error("Too many OTP verification attempts. Try again in an hour.");
  }

  if (Date.now() > user.emailOTPExpires) {
    user.emailOTP = undefined;
    user.emailOTPExpires = undefined;
    user.emailOTPAttempts = 0;
    user.emailOTPAttemptWindowStartedAt = undefined;
    user.newEmail = undefined;
    await user.save();
    res.status(400);
    throw new Error("OTP expired");
  }

  const isValidOTP = await user.matchEmailOTP(otp);

  if (!isValidOTP) {
    user.emailOTPAttempts = (user.emailOTPAttempts || 0) + 1;
    if (!user.emailOTPAttemptWindowStartedAt) {
      user.emailOTPAttemptWindowStartedAt = new Date(now);
    }
    await user.save();

    res.status(400);
    throw new Error("Invalid OTP");
  }

  // Update Email
  user.email = user.newEmail;
  user.emailOTP = undefined;
  user.emailOTPExpires = undefined;
  user.emailOTPAttempts = 0;
  user.emailOTPAttemptWindowStartedAt = undefined;
  user.newEmail = undefined;

  await user.save();

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    points: user.points,
    settings: user.settings,
  });
});

// ─────────────────────────────────────────────────────────────────────
// INTERNAL HELPER — send OTP email without blocking registration
// ─────────────────────────────────────────────────────────────────────
async function _sendVerificationEmailAsync(user) {
  const rawOtp = crypto.randomInt(100000, 999999).toString();
  const otpHash = await bcrypt.hash(rawOtp, 10);
  const now = new Date();

  await User.findByIdAndUpdate(user._id, {
    $set: {
      emailOTP: otpHash,
      emailOTPExpires: new Date(now.getTime() + OTP_EXPIRY_MS),
      emailOTPAttempts: 0,
      emailOTPAttemptWindowStartedAt: now,
      emailOTPResendCooldown: new Date(now.getTime() + OTP_RESEND_COOLDOWN_MS),
      newEmail: null,
    },
  });

  await sendEmail({
    to: user.email,
    subject: "StudyAlone — Verify Your Email Address",
    text: `Hello ${user.name},\n\nYour 6-digit email verification code is: ${rawOtp}\n\nThis code expires in 10 minutes.`,
    html: _buildOtpHtml(user.name, rawOtp, "Verify Your Email", "Use this code to verify your StudyAlone account."),
  });
}

// ─────────────────────────────────────────────────────────────────────
// HTML email builder
// ─────────────────────────────────────────────────────────────────────
function _buildOtpHtml(name, otp, title, subtitle) {
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
  <body style="margin:0;padding:0;background:#0b0b0d;font-family:'Segoe UI',Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0d;padding:40px 20px">
      <tr><td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#16161a;border-radius:16px;border:1px solid #2a2a35;overflow:hidden;">
          <!-- Header -->
          <tr><td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;text-align:center">
            <h1 style="margin:0;color:#fff;font-size:24px;font-weight:700;letter-spacing:-0.5px">📚 StudyAlone</h1>
          </td></tr>
          <!-- Body -->
          <tr><td style="padding:40px;">
            <h2 style="margin:0 0 8px;color:#e2e8f0;font-size:20px">${title}</h2>
            <p style="color:#94a3b8;font-size:14px;margin:0 0 28px">Hello <strong style="color:#c4b5fd">${name}</strong>, ${subtitle}</p>
            <!-- OTP Box -->
            <div style="background:#0b0b0d;border:2px solid #6366f1;border-radius:12px;padding:28px;text-align:center;margin:0 0 28px">
              <p style="margin:0 0 8px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:2px">Your Verification Code</p>
              <p style="margin:0;font-size:42px;font-weight:800;letter-spacing:8px;color:#a78bfa;font-family:monospace">${otp}</p>
              <p style="margin:12px 0 0;font-size:12px;color:#64748b">⏱ Expires in 10 minutes</p>
            </div>
            <p style="color:#475569;font-size:12px;margin:0">If you didn't request this, you can safely ignore this email. Your account remains secure.</p>
          </td></tr>
          <!-- Footer -->
          <tr><td style="background:#0b0b0d;padding:20px 40px;border-top:1px solid #1e1e2a;text-align:center">
            <p style="margin:0;font-size:11px;color:#334155">© ${new Date().getFullYear()} StudyAlone. All rights reserved.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
  </html>`;
}

// @desc    Send OTP to current user's email for verification
// @route   POST /api/auth/otp/send-verification
// @access  Private
const sendVerificationOTP = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "+emailOTP +emailOTPExpires +emailOTPAttempts +emailOTPAttemptWindowStartedAt +emailOTPResendCooldown"
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.emailVerified) {
    return res.status(200).json({ message: "Email already verified.", alreadyVerified: true });
  }

  // Enforce 60-second resend cooldown
  if (user.emailOTPResendCooldown && new Date() < user.emailOTPResendCooldown) {
    const secondsLeft = Math.ceil(
      (user.emailOTPResendCooldown.getTime() - Date.now()) / 1000
    );
    res.status(429);
    throw new Error(`Please wait ${secondsLeft} seconds before requesting a new code.`);
  }

  const rawOtp = crypto.randomInt(100000, 999999).toString();
  const otpHash = await bcrypt.hash(rawOtp, 10);
  const now = new Date();

  user.emailOTP = otpHash;
  user.emailOTPExpires = new Date(now.getTime() + OTP_EXPIRY_MS);
  user.emailOTPAttempts = 0;
  user.emailOTPAttemptWindowStartedAt = now;
  user.emailOTPResendCooldown = new Date(now.getTime() + OTP_RESEND_COOLDOWN_MS);
  user.newEmail = null; // this is account verification, not email change
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "StudyAlone — Verify Your Email Address",
    text: `Hello ${user.name},\n\nYour 6-digit email verification code is: ${rawOtp}\n\nThis code expires in 10 minutes.`,
    html: _buildOtpHtml(user.name, rawOtp, "Verify Your Email", "Use this code to verify your StudyAlone account."),
  });

  res.status(200).json({
    message: "Verification code sent to your email.",
    resendAvailableAt: new Date(now.getTime() + OTP_RESEND_COOLDOWN_MS).toISOString(),
  });
});

// @desc    Verify OTP and mark emailVerified = true
// @route   PUT /api/auth/otp/verify-email
// @access  Private
const verifyCurrentEmailOTP = asyncHandler(async (req, res) => {
  const { otp } = req.body;
  const user = await User.findById(req.user._id).select(
    "+emailOTP +emailOTPExpires +emailOTPAttempts +emailOTPAttemptWindowStartedAt"
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.emailVerified) {
    return res.status(200).json({ message: "Email already verified.", emailVerified: true });
  }

  if (!user.emailOTP || !user.emailOTPExpires) {
    res.status(400);
    throw new Error("No verification code found. Please request a new one.");
  }

  const now = Date.now();
  const attemptWindowStart = user.emailOTPAttemptWindowStartedAt
    ? new Date(user.emailOTPAttemptWindowStartedAt).getTime()
    : now;

  // Reset attempt counter if window expired
  if (now - attemptWindowStart >= OTP_ATTEMPT_WINDOW_MS) {
    user.emailOTPAttempts = 0;
    user.emailOTPAttemptWindowStartedAt = new Date(now);
  }

  if ((user.emailOTPAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    res.status(429);
    throw new Error("Too many failed attempts. Please request a new verification code.");
  }

  if (Date.now() > user.emailOTPExpires) {
    user.emailOTP = undefined;
    user.emailOTPExpires = undefined;
    user.emailOTPAttempts = 0;
    await user.save();
    res.status(400);
    throw new Error("Verification code expired. Please request a new one.");
  }

  const isValid = await user.matchEmailOTP(otp);

  if (!isValid) {
    user.emailOTPAttempts = (user.emailOTPAttempts || 0) + 1;
    await user.save();
    const attemptsLeft = MAX_OTP_ATTEMPTS - user.emailOTPAttempts;
    res.status(400);
    throw new Error(
      attemptsLeft > 0
        ? `Invalid code. ${attemptsLeft} attempt${attemptsLeft > 1 ? "s" : ""} remaining.`
        : "Invalid code. Please request a new verification code."
    );
  }

  // ✅ OTP valid — mark email as verified
  user.emailVerified = true;
  user.emailOTP = undefined;
  user.emailOTPExpires = undefined;
  user.emailOTPAttempts = 0;
  user.emailOTPAttemptWindowStartedAt = undefined;
  await user.save();

  res.status(200).json({
    message: "Email verified successfully! 🎉",
    emailVerified: true,
  });
});

module.exports = {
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
};
