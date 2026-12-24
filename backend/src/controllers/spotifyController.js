const asyncHandler = require("express-async-handler");
const axios = require("axios");
const crypto = require("crypto");
const SpotifyToken = require("../models/SpotifyToken");

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI;

/**
 * OAuth state bound to the signed-in user, so a code from someone else's
 * Spotify login cannot be attached to this account. Derived rather than stored
 * in a cookie because the frontend may be on another site, where it is blocked.
 */
const oauthStateFor = (userId) =>
  crypto.createHmac("sha256", process.env.JWT_SECRET).update(`spotify:${userId}`).digest("hex");

// The web client treats 401 as "our session expired" and signs the user out,
// so Spotify's own auth failures must not reuse that status.
const spotifyStatus = (error) => {
  const status = error.response?.status || 500;
  return status === 401 ? 409 : status;
};

// @desc    Get Spotify Login URL
// @route   GET /api/spotify/login
// @access  Private
const getLoginUrl = asyncHandler(async (req, res) => {
  const state = oauthStateFor(req.user._id);

  const scopes =
    "user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private";
  const url = `https://accounts.spotify.com/authorize?response_type=code&client_id=${CLIENT_ID}&scope=${encodeURIComponent(scopes)}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&state=${state}`;
  res.json({ url, state });
});

// @desc    Handle Spotify Callback
// @route   POST /api/spotify/callback
// @access  Private
const callback = asyncHandler(async (req, res) => {
  const { code, state } = req.body;

  if (state !== oauthStateFor(req.user._id)) {
    res.status(400);
    throw new Error("Invalid OAuth state parameter.");
  }
  const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI;

  try {
    const response = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization:
            "Basic " +
            Buffer.from(
              process.env.SPOTIFY_CLIENT_ID +
                ":" +
                process.env.SPOTIFY_CLIENT_SECRET,
            ).toString("base64"),
        },
      },
    );

    const { access_token, refresh_token, expires_in } = response.data;

    // Save access token to DB (optional, but good for session persistence if not using cookies for everything)
    await SpotifyToken.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresIn: expires_in,
        expiresAt: new Date(Date.now() + expires_in * 1000),
      },
      { upsert: true, new: true },
    );

    // Set HTTP-Only Cookie for Refresh Token (Security Best Practice)
    if (refresh_token) {
      res.cookie("spotify_refresh_token", refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    }

    res.json({
      success: true,
      message: "Spotify Connected",
      access_token,
      expires_in,
    });
  } catch (error) {
    console.error("Spotify Auth Error:", error.response?.data || error.message);
    res.status(400);
    throw new Error("Failed to authenticate with Spotify");
  }
});

// Helper to get valid token
const getValidToken = async (userId) => {
  const tokenDoc = await SpotifyToken.findOne({ user: userId });
  if (!tokenDoc) return null;

  if (new Date() >= tokenDoc.expiresAt) {
    try {
      const response = await axios.post(
        "https://accounts.spotify.com/api/token",
        new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: tokenDoc.refreshToken,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization:
              "Basic " +
              Buffer.from(CLIENT_ID + ":" + CLIENT_SECRET).toString("base64"),
          },
        },
      );

      const { access_token, expires_in } = response.data;
      tokenDoc.accessToken = access_token;
      tokenDoc.expiresIn = expires_in;
      tokenDoc.expiresAt = new Date(Date.now() + expires_in * 1000);
      await tokenDoc.save();
      return access_token;
    } catch (error) {
      console.error("Error refreshing token", error.response?.data || error);
      return null;
    }
  }
  return tokenDoc.accessToken;
};

// @desc    Get Playback State
// @route   GET /api/spotify/player
// @access  Private
const getPlaybackState = asyncHandler(async (req, res) => {
  const token = await getValidToken(req.user._id);
  if (!token) {
    return res.json({ connected: false });
  }

  try {
    const response = await axios.get("https://api.spotify.com/v1/me/player", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 204) {
      return res.json({ is_playing: false });
    }

    res.json({ ...response.data, connected: true });
  } catch (error) {
    res
      .status(spotifyStatus(error))
      .json({ message: "Spotify API error" });
  }
});

// @desc    Play/Pause
// @route   POST /api/spotify/play
// @access  Private
const play = asyncHandler(async (req, res) => {
  const token = await getValidToken(req.user._id);
  if (!token) return res.status(409).json({ message: "Spotify is not connected" });

  try {
    await axios.put(
      "https://api.spotify.com/v1/me/player/play",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    res.json({ success: true });
  } catch (error) {
    //  console.error(error.response?.data);
    res
      .status(spotifyStatus(error))
      .json({ message: "Action failed" });
  }
});

const pause = asyncHandler(async (req, res) => {
  const token = await getValidToken(req.user._id);
  if (!token) return res.status(409).json({ message: "Spotify is not connected" });

  try {
    await axios.put(
      "https://api.spotify.com/v1/me/player/pause",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    res.json({ success: true });
  } catch (error) {
    res
      .status(spotifyStatus(error))
      .json({ message: "Action failed" });
  }
});

const next = asyncHandler(async (req, res) => {
  const token = await getValidToken(req.user._id);
  if (!token) return res.status(409).json({ message: "Spotify is not connected" });

  try {
    await axios.post(
      "https://api.spotify.com/v1/me/player/next",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    res.json({ success: true });
  } catch (error) {
    res
      .status(spotifyStatus(error))
      .json({ message: "Action failed" });
  }
});

const previous = asyncHandler(async (req, res) => {
  const token = await getValidToken(req.user._id);
  if (!token) return res.status(409).json({ message: "Spotify is not connected" });

  try {
    await axios.post(
      "https://api.spotify.com/v1/me/player/previous",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    res.json({ success: true });
  } catch (error) {
    res
      .status(spotifyStatus(error))
      .json({ message: "Action failed" });
  }
});

module.exports = {
  getLoginUrl,
  callback,
  getPlaybackState,
  play,
  pause,
  next,
  previous,
};
