const jwt = require("jsonwebtoken");

const JWT_ALGORITHM = "HS256";
const TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
const COOKIE_NAME = "jwt";

/**
 * Cookie hardening is decided by the server's own environment, never by
 * request headers. The previous implementation inspected Host/Origin for
 * "localhost", which a client controls: a page served from
 * `localhost.attacker.example` could make production issue a non-Secure cookie.
 *
 * Secure by default: only an explicit `development` or `test` NODE_ENV relaxes
 * the flags, so a deploy that forgets to set NODE_ENV fails closed.
 */
const isInsecureEnv = () => ["development", "test"].includes(process.env.NODE_ENV);

const baseCookieOptions = () => {
  const secure = !isInsecureEnv();
  return {
    httpOnly: true,
    secure,
    // The SPA and API live on different sites in production, so the cookie must
    // be SameSite=None (which browsers only accept together with Secure).
    sameSite: secure ? "none" : "lax",
    path: "/",
  };
};

const signToken = (userId, tokenVersion = 0) =>
  jwt.sign({ userId: String(userId), tv: tokenVersion }, process.env.JWT_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: TOKEN_TTL_SECONDS,
  });

/**
 * Verifies one of our own session JWTs. The algorithm is pinned so a token can
 * never downgrade verification (e.g. `alg: none`).
 */
const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] });

/**
 * Signs a session token for `user` and sets it as an httpOnly cookie.
 *
 * `user` is a user document (or any object with `_id` and `tokenVersion`). The
 * token embeds `tokenVersion`; bumping it on the user revokes every session
 * issued before the bump (password change, "log out everywhere").
 */
const generateToken = (res, user) => {
  const userId = user?._id ?? user;
  const token = signToken(userId, user?.tokenVersion ?? 0);

  res.cookie(COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: TOKEN_TTL_SECONDS * 1000,
  });

  return token;
};

/** Expires the session cookie using the same attributes it was set with. */
const clearAuthCookie = (res) => {
  res.cookie(COOKIE_NAME, "", { ...baseCookieOptions(), expires: new Date(0) });
};

module.exports = generateToken;
module.exports.generateToken = generateToken;
module.exports.signToken = signToken;
module.exports.verifyToken = verifyToken;
module.exports.clearAuthCookie = clearAuthCookie;
module.exports.COOKIE_NAME = COOKIE_NAME;
