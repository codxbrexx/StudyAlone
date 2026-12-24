const { resolveUserFromToken, AuthError } = require("../middleware/authMiddleware");
const logger = require("../utils/logger");

const guestUser = (socket) => ({
  _id: `guest-${socket.id}`,
  name: `Guest ${socket.id.substring(0, 4)}`,
  picture: "https://github.com/shadcn.png",
  isGuest: true,
});

const readCookie = (header, name) => {
  if (!header) return undefined;
  const prefix = `${name}=`;
  const pair = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  if (!pair) return undefined;
  const raw = pair.slice(prefix.length);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

const bearerFrom = (header) =>
  typeof header === "string" && header.startsWith("Bearer ") ? header.slice(7).trim() : undefined;

/**
 * Socket.IO handshake auth.
 *
 * Unauthenticated sockets are allowed in as guests (rooms are joinable without
 * an account). A *presented* credential, however, goes through the same
 * validation as the HTTP API: revoked tokens are not honoured, and banned or
 * suspended accounts are refused rather than silently downgraded to a guest.
 */
async function socketAuth(socket, next) {
  const { auth, headers } = socket.handshake;
  const token =
    auth?.token || bearerFrom(headers?.authorization) || readCookie(headers?.cookie, "jwt");

  if (!token) {
    socket.user = guestUser(socket);
    return next();
  }

  try {
    socket.user = await resolveUserFromToken(token);
    return next();
  } catch (error) {
    if (error instanceof AuthError && error.status === 403) {
      return next(new Error(error.message));
    }
    if (!(error instanceof AuthError)) {
      logger.error("Socket auth failed with a non-auth error", { error: error.message });
    }
    // Expired/invalid token (or a transient failure): continue as a guest.
    socket.user = guestUser(socket);
    return next();
  }
}

module.exports = socketAuth;
