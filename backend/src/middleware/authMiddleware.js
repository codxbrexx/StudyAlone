const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { verifyToken } = require("../utils/generateToken");
const { auth: firebaseAuth, isFirebaseConfigured } = require("../config/firebase");

/**
 * An authentication/authorization failure that carries its own HTTP status, so
 * callers can tell "your credentials are bad" (401/403) apart from "the
 * database is down" (an ordinary Error -> 500). The old middleware turned every
 * exception, including DB outages, into a misleading 401.
 */
class AuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

const TOKEN_FAILED = "Not authorized, token failed";

/**
 * Every credential the request presents: the cookie first, then the
 * `Authorization: Bearer` header. Both are tried so a stale cookie cannot lock
 * out a client that also holds a valid bearer token (mobile app, extension,
 * browsers that block third-party cookies).
 */
const extractTokens = (req) => {
  const tokens = [];
  if (req.cookies?.jwt) tokens.push(req.cookies.jwt);

  const header = req.headers?.authorization;
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    const bearer = header.slice(7).trim();
    if (bearer && !tokens.includes(bearer)) tokens.push(bearer);
  }
  return tokens;
};

/** Rejects banned/suspended accounts. Applies to every session, not only login. */
const assertAccountActive = (user) => {
  if (user.status === "banned") {
    throw new AuthError("Your account has been banned. Please contact support.", 403);
  }
  if (user.status === "suspended") {
    throw new AuthError("Your account has been suspended. Please contact support.", 403);
  }
};

const findUserById = async (id) => {
  try {
    return await User.findById(id).select("-password");
  } catch (err) {
    if (err.name === "CastError") return null; // malformed id inside a signed token
    throw err;
  }
};

/**
 * Resolves a Firebase ID token to a local user.
 *
 * Linking an unknown Firebase identity to an existing account by email is only
 * allowed when Firebase reports the email as verified. Without that check,
 * anyone could create a Firebase email/password account for a victim's address
 * (never confirming it) and be handed the victim's StudyAlone account.
 */
const resolveFirebaseUser = async (token) => {
  if (!isFirebaseConfigured || !firebaseAuth) return null;

  let decoded;
  try {
    decoded = await firebaseAuth.verifyIdToken(token);
  } catch {
    return null; // not a (valid) Firebase token
  }
  if (!decoded?.uid) return null;

  let user = await User.findOne({ firebaseUid: decoded.uid }).select("-password");

  if (!user && decoded.email && decoded.email_verified === true) {
    user = await User.findOne({ email: String(decoded.email).toLowerCase() }).select("-password");
    if (user) {
      if (user.firebaseUid && user.firebaseUid !== decoded.uid) return null;
      await User.updateOne({ _id: user._id }, { $set: { firebaseUid: decoded.uid } });
      user.firebaseUid = decoded.uid;
    }
  }
  return user;
};

/**
 * Turns one token into an active user, or throws AuthError.
 * Our own JWT is tried first: it is a local, constant-time check, whereas the
 * Firebase path may hit the network for signing certificates.
 */
const resolveUserFromToken = async (token) => {
  let claims = null;
  try {
    claims = verifyToken(token);
  } catch {
    claims = null;
  }

  let user;
  if (claims) {
    user = await findUserById(claims.userId);
    if (!user) throw new AuthError("Not authorized, user no longer exists");
    // A token minted before the user's tokenVersion was bumped is revoked.
    if ((claims.tv ?? 0) !== (user.tokenVersion ?? 0)) throw new AuthError(TOKEN_FAILED);
  } else {
    user = await resolveFirebaseUser(token);
    if (!user) throw new AuthError(TOKEN_FAILED);
  }

  assertAccountActive(user);
  return user;
};

/**
 * Authenticates a request from whichever credentials it carries.
 * Returns the user, or throws AuthError (401 no/invalid credentials, 403
 * banned/suspended). Non-auth failures (e.g. database errors) propagate as-is.
 */
const authenticateRequest = async (req) => {
  const tokens = extractTokens(req);
  if (tokens.length === 0) throw new AuthError("Not authorized, no token");

  let lastError = new AuthError(TOKEN_FAILED);
  for (const token of tokens) {
    try {
      return await resolveUserFromToken(token);
    } catch (err) {
      if (!(err instanceof AuthError) || err.status !== 401) throw err;
      lastError = err;
    }
  }
  throw lastError;
};

const protect = asyncHandler(async (req, res, next) => {
  try {
    req.user = await authenticateRequest(req);
  } catch (err) {
    if (err instanceof AuthError) res.status(err.status);
    throw err;
  }
  next();
});

/** Attaches `req.user` when valid credentials are present; never rejects. */
const optionalAuth = asyncHandler(async (req, res, next) => {
  if (extractTokens(req).length > 0) {
    try {
      req.user = await authenticateRequest(req);
    } catch (err) {
      if (!(err instanceof AuthError)) throw err;
      // Invalid/expired/banned credentials simply mean "anonymous" here.
    }
  }
  next();
});

module.exports = {
  protect,
  optionalAuth,
  authenticateRequest,
  resolveUserFromToken,
  AuthError,
};
