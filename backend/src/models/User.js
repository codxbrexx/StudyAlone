const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      // Emails from Google/Firebase are not guaranteed to be lowercase; without
      // normalisation the same person can end up with two accounts.
      lowercase: true,
      trim: true,
    },
    picture: {
      type: String,
      default: "https://github.com/shadcn.png",
    },
    password: {
      type: String,
      required: true,
    },
    googleId: {
      type: String,
      default: null,
      select: false,
    },
    firebaseUid: {
      type: String,
      default: null,
      sparse: true,
      index: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    // false while the stored password is a random placeholder the user never
    // chose (Google sign-up). Such accounts may set a password without
    // supplying a "current" one.
    hasLocalPassword: {
      type: Boolean,
      default: true,
    },
    // Embedded in every session JWT. Incrementing it revokes all existing
    // sessions (password change, account recovery).
    tokenVersion: {
      type: Number,
      default: 0,
    },
    settings: {
      theme: { type: String, default: "light" },
      autoStartSession: { type: Boolean, default: false },
      autoStartBreak: { type: Boolean, default: false },
      motivationalQuotes: { type: Boolean, default: true },
      focusDuration: { type: Number, default: 25 },
      shortBreakDuration: { type: Number, default: 5 },
      longBreakDuration: { type: Number, default: 15 },
      dailyGoal: { type: Number, default: 8 },
      soundEnabled: { type: Boolean, default: true },
      strictMode: { type: Boolean, default: false },
      // No defaults: a missing value lets the client apply its own.
      autoStartPomodoro: { type: Boolean },
      pomodoroDuration: { type: Number },
      longBreakInterval: { type: Number },
      autoMiniTimer: { type: Boolean },
      use24HourClock: { type: Boolean },
      enablePrepareTime: { type: Boolean },
      tickingSound: { type: Boolean },
      tickingVolume: { type: Number },
      tickingSpeed: { type: String },
      alarmEnabled: { type: Boolean },
      alarmSound: { type: String },
      alarmVolume: { type: Number },
      alarmRepeat: { type: Number },
      font: { type: String },
      deepFocusMode: { type: Boolean },
      deepFocusTab: { type: String },
      allowedSites: { type: [String], default: undefined },
      blockedSites: { type: [String], default: undefined },
      showWidget: { type: Boolean },
      motivationQuotes: { type: [String], default: undefined },
    },
    points: {
      type: Number,
      default: 10,
    },
    lastCoinResetDate: {
      type: Date,
      default: Date.now,
    },
    xp: {
      total: { type: Number, default: 0, index: true },
      weekly: { type: Number, default: 0 },
      monthly: { type: Number, default: 0 },
      daily: { type: Number, default: 0 },
      lastDailyDate: { type: String, default: null },
      level: { type: Number, default: 1 },
    },
    badges: [{ type: String }],
    earnedBadges: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        icon: { type: String },
        earnedAt: { type: Date, default: Date.now },
        tier: { type: String, enum: ["bronze", "silver", "gold", "platinum"], default: "bronze" },
      },
    ],
    currentStreak: { type: Number, default: 1 },
    longestStreak: { type: Number, default: 1 },
    lastFocusDate: { type: Date, default: null },
    bio: { type: String, maxlength: 160, default: "" },
    country: { type: String, default: "" },
    countryFlag: { type: String, default: "🇮🇳" },
    giftsCount: { type: Number, default: 0 },
    receivedGifts: [
      {
        giftId: { type: String },
        giftName: { type: String },
        emoji: { type: String },
        cost: { type: Number, default: 1 },
        senderName: { type: String },
        bgColor: { type: String, default: "bg-[#ffe49e]" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    streakShield: {
      active: { type: Boolean, default: false },
      expiresAt: { type: Date, default: null },
    },
    roomsJoined: { type: Number, default: 0 },
    isGuest: {
      type: Boolean,
      default: false,
    },
    fulfilledRazorpayOrders: { type: [String], select: false, default: undefined },
    subscription: {
      plan: {
        type: String,
        enum: ["free", "plus", "pro", "lifetime"],
        default: "free",
      },
      status: {
        type: String,
        enum: ["active", "trialing", "past_due", "canceled", "expired"],
        default: "active",
      },
      provider: { type: String, default: null },
      providerCustomerId: { type: String, default: null },
      providerSubId: { type: String, default: null },
      currentPeriodStart: { type: Date, default: null },
      currentPeriodEnd: { type: Date, default: null },
      cancelAtPeriodEnd: { type: Boolean, default: false },
    },
    equippedFrame: {
      type: String,
      default: "default",
    },
    unlockedFrames: [{ type: String }],
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "banned", "suspended"],
      default: "active",
      index: true,
    },
    banReason: {
      type: String,
      select: false, // Do not return by default
    },
    emailOTP: {
      type: String,
      select: false,
    },
    emailOTPExpires: {
      type: Date,
      select: false,
    },
    emailOTPAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    emailOTPAttemptWindowStartedAt: {
      type: Date,
      select: false,
    },
    emailOTPResendCooldown: {
      type: Date,
      select: false,
    },
    newEmail: {
      type: String,
      select: false,
    },
    studyProfile: {
      stream: {
        type: String,
        enum: ["engineering", "medical", "commerce", "competitive", "custom"],
        default: null,
      },
      customStreamName: { type: String, default: "" },
      subjects: [
        {
          name: { type: String, required: true },
          difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium",
          },
        },
      ],
      examDate: { type: Date, default: null },
      weeklyGoalHours: { type: Number, default: 20 },
      availableHoursPerDay: { type: Number, default: 4 },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (typeof enteredPassword !== "string") return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.matchEmailOTP = async function (enteredOTP) {
  if (!this.emailOTP) {
    return false;
  }

  if (typeof enteredOTP !== "string") return false;
  return bcrypt.compare(enteredOTP, this.emailOTP);
};

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  // A new password invalidates every session issued with the old one. Brand-new
  // documents start at 0 and have no sessions to revoke.
  if (!this.isNew) {
    this.tokenVersion = (this.tokenVersion || 0) + 1;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model("User", userSchema);

module.exports = User;
