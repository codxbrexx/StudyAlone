const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id format");
const email = z.email("Invalid email address").trim().toLowerCase();
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .regex(/[A-Za-z]/, "Password must include at least one letter")
  .regex(/\d/, "Password must include at least one number");
const safeString = (label, max = 500) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);
const optionalTrimmedString = (max = 500) =>
  z.string().trim().max(max, `Must be at most ${max} characters`).optional();
const isoDate = z.coerce.date();

const taskBodySchema = z
  .object({
    title: safeString("Title", 120),
    description: optionalTrimmedString(2000),
    priority: z.enum(["low", "medium", "high"]).optional(),
    estimatedPomodoros: z
      .coerce.number()
      .int()
      .min(1)
      .max(100)
      .optional(),
    category: optionalTrimmedString(120),
    // nullable: coercing null would store 1970 instead of clearing the date
    deadline: isoDate.nullable().optional(),
    dueDate: isoDate.nullable().optional(),
    isAllDay: z.coerce.boolean().optional(),
    isCompleted: z.coerce.boolean().optional(),
    completedPomodoros: z.coerce.number().int().min(0).max(1000).optional(),
  })
  .strict();

const taskUpdateBodySchema = taskBodySchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

const sessionBodySchema = z
  .object({
    task: objectId.optional(),
    type: z.enum(["focus", "shortBreak", "longBreak"]),
    startTime: isoDate,
    endTime: isoDate.optional(),
    duration: z.coerce.number().min(0).max(86400),
    mood: z.enum(["happy", "neutral", "sad", "focused", "distracted"]).optional(),
    tag: optionalTrimmedString(50),
  })
  .strict();

const sessionUpdateBodySchema = z
  .object({
    task: objectId.optional().nullable(),
    endTime: isoDate.optional(),
    duration: z.coerce.number().min(0).max(86400).optional(),
    mood: z.enum(["happy", "neutral", "sad", "focused", "distracted"]).optional(),
    // Learning Journal fields
    reflection: z.string().max(280).optional(),
    energyRating: z.coerce.number().int().min(1).max(5).optional(),
    focusQuality: z.coerce.number().int().min(1).max(5).optional(),
    linkedDocumentId: objectId.optional().nullable(),
    milestone: z.boolean().optional(),
    note: z.string().max(2000).optional(),
    subject: optionalTrimmedString(80),
    tags: z.array(z.string().trim().max(50)).max(20).optional(),
    keyInsights: optionalTrimmedString(500),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

const userSettingsSchema = z
  .object({
    // Legacy fields
    theme: z.enum(["light", "dark", "gray", "blue", "green", "purple"]).optional(),
    autoStartSession: z.boolean().optional(),
    autoStartBreak: z.boolean().optional(),
    autoStartPomodoro: z.boolean().optional(),
    motivationalQuotes: z.boolean().optional(),
    focusDuration: z.coerce.number().int().min(1).max(240).optional(),
    shortBreakDuration: z.coerce.number().int().min(1).max(60).optional(),
    longBreakDuration: z.coerce.number().int().min(1).max(120).optional(),
    dailyGoal: z.coerce.number().int().min(1).max(24).optional(),
    soundEnabled: z.boolean().optional(),
    strictMode: z.boolean().optional(),
    // Timer settings
    pomodoroDuration: z.coerce.number().int().min(1).max(240).optional(),
    longBreakInterval: z.coerce.number().int().min(1).max(20).optional(),
    autoMiniTimer: z.boolean().optional(),
    use24HourClock: z.boolean().optional(),
    enablePrepareTime: z.boolean().optional(),
    // Audio settings
    tickingSound: z.boolean().optional(),
    tickingVolume: z.coerce.number().int().min(0).max(100).optional(),
    tickingSpeed: z.enum(["Slow", "Normal", "Fast"]).optional(),
    alarmEnabled: z.boolean().optional(),
    alarmSound: z.string().max(50).optional(),
    alarmVolume: z.coerce.number().int().min(0).max(100).optional(),
    alarmRepeat: z.coerce.number().int().min(1).max(10).optional(),
    // Theme / Display settings
    font: z.string().max(100).optional(),
    // Deep Focus settings
    deepFocusMode: z.boolean().optional(),
    deepFocusTab: z.enum(["allow", "block"]).optional(),
    allowedSites: z.array(z.string().max(200)).max(50).optional(),
    blockedSites: z.array(z.string().max(200)).max(50).optional(),
    // Motivation
    showWidget: z.boolean().optional(),
    motivationQuotes: z.array(z.string().max(500)).max(50).optional(),
  });
// Note: no .strict() — allows graceful forward-compatibility with new settings fields

const authSchemas = {
  register: z
    .object({
      name: safeString("Name", 100),
      email,
      password,
    })
    .strict(),
  login: z
    .object({
      email,
      password: z.string().min(1, "Password is required"),
    })
    .strict(),
  guest: z
    .object({
      guestId: objectId.nullable().optional(),
    })
    .strict(),
  google: z
    .object({
      token: z.string().trim().max(16384).optional(),
      googleToken: z.string().trim().max(16384).optional(),
      firebaseToken: z.string().trim().max(16384).optional(),
    })
    .refine((data) => Boolean(data.token || data.googleToken || data.firebaseToken), {
      message: "At least one authentication token must be provided",
      path: ["token"],
    }),
  profileUpdate: z
    .object({
      name: safeString("Name", 100).optional(),
      email: email.optional(),
      password: password.optional(),
      // Required (and checked) by the controller whenever `password` is set.
      currentPassword: z.string().max(128).optional(),
      // Profile fields
      bio: z.string().trim().max(160, "Bio must be at most 160 characters").optional(),
      country: z.string().trim().max(100, "Country must be at most 100 characters").optional(),
      // Picture stored as URL (after cloud upload) or Base64 for now
      picture: z.string().max(2097152, "Picture data too large").optional(),
      settings: userSettingsSchema.optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field must be provided",
    }),
  otpSend: z
    .object({
      newEmail: email,
    })
    .strict(),
  otpVerify: z
    .object({
      otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
    })
    .strict(),
};

const feedbackBodySchema = z
  .object({
    message: safeString("Message", 4000),
    email: email.optional(),
    category: z.enum(["bug", "feature", "other"]).optional(),
    deviceInfo: z
      .object({
        userAgent: optionalTrimmedString(500),
        platform: optionalTrimmedString(200),
        screenSize: optionalTrimmedString(50),
      })
      .strict()
      .optional(),
  })
  .strict();

const llmBodySchema = z
  .object({
    prompt: safeString("Prompt", 12000),
    model: optionalTrimmedString(100),
    options: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

// AI endpoints: bound prompt size (cost) and pin history roles to the two the
// chat UI sends, so a client cannot inject "system"-style turns.
const aiChatBodySchema = z
  .object({
    // Notes summaries send the whole note body, hence the generous cap.
    message: safeString("Message", 20000),
    history: z
      .array(
        z
          .object({
            role: z.enum(["user", "assistant"]),
            // Truncate rather than reject: the client resends recent turns, so
            // one long pasted message must not break every later request.
            text: z.string().transform((t) => t.slice(0, 4000)),
          })
          .strict(),
      )
      .max(20, "History is limited to 20 messages")
      .optional(),
  })
  .strict();

const aiRagQueryBodySchema = z
  .object({
    query: safeString("Query", 1000),
  })
  .strict();

const aiSynthesizeBodySchema = z
  .object({
    topic: optionalTrimmedString(200),
  })
  .strict();

const spotifyCallbackSchema = z
  .object({
    code: safeString("Code", 2048),
    state: safeString("State", 128),
  })
  .strict();

const workLogStopSchema = z
  .object({
    notes: optionalTrimmedString(2000),
    breakTime: z.coerce.number().min(0).max(86400).optional(),
  })
  .strict();

const idParamSchema = z
  .object({
    id: objectId,
  })
  .strict();

const sessionQuerySchema = z
  .object({
    range: z.enum(["today", "week", "month"]).optional(),
  })
  .strict();

const adminUsersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(1000).optional(),
    search: optionalTrimmedString(120),
    role: z.enum(["user", "admin"]).optional(),
    status: z.enum(["active", "banned", "suspended"]).optional(),
  })
  .strict();

const adminUserStatusBodySchema = z
  .object({
    status: z.enum(["active", "banned", "suspended"]),
    banReason: optionalTrimmedString(500),
  })
  .strict();

const adminFeedbackStatusBodySchema = z
  .object({
    status: z.enum(["new", "in-progress", "resolved", "closed"]),
  })
  .strict();

const studyProfileBodySchema = z
  .object({
    stream: z
      .enum(["engineering", "medical", "commerce", "competitive", "custom"])
      .optional(),
    customStreamName: optionalTrimmedString(100),
    subjects: z
      .array(
        z.object({
          name: safeString("Subject name", 100),
          difficulty: z.enum(["easy", "medium", "hard"]).optional(),
        }),
      )
      .max(20)
      .optional(),
    examDate: isoDate.optional().nullable(),
    weeklyGoalHours: z.coerce.number().min(1).max(100).optional(),
    availableHoursPerDay: z.coerce.number().min(0.5).max(16).optional(),
  })
  .strict();

// Focus Room Schemas
const roomBodySchema = z
  .object({
    name: safeString("Room name", 60),
    description: optionalTrimmedString(200),
    maxParticipants: z.coerce.number().int().min(2).max(100).optional(),
    visibility: z.enum(["public", "private", "stream"]).optional(),
    stream: z
      .enum(["engineering", "medical", "commerce", "competitive", "custom"])
      .nullable()
      .optional(),
    timerConfig: z
      .object({
        focusDuration: z.coerce.number().int().min(1).max(240).optional(),
        shortBreakDuration: z.coerce.number().int().min(1).max(60).optional(),
        longBreakDuration: z.coerce.number().int().min(1).max(120).optional(),
        autoStart: z.boolean().optional(),
      })
      .optional(),
    ambientPreset: z
      .enum(["none", "lofi", "rain", "binaural", "cafe", "fireplace", "forest"])
      .optional(),
  })
  .strict();

const roomGoalBodySchema = z
  .object({
    targetMinutes: z
      .coerce
      .number()
      .int()
      .min(10, "targetMinutes must be between 10 and 1440")
      .max(1440, "targetMinutes must be between 10 and 1440")
      .optional(),
    title: z.string().trim().min(1, "Goal title cannot be empty").max(80, "Goal title must be at most 80 characters").optional(),
  })
  .strict()
  .refine((data) => data.targetMinutes !== undefined || data.title !== undefined, {
    message: "At least one of targetMinutes or title must be provided",
  });

const roomIdOrSlugParamSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
  })
  .strict();

const roomPinMessageParamSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    messageId: objectId,
  })
  .strict();

// Note Schemas
const noteBodySchema = z
  .object({
    title: optionalTrimmedString(200),
    content: z.string().max(50000).optional(),
    folder: optionalTrimmedString(100),
    tags: z.array(z.string().trim().max(50)).max(20).optional(),
    color: optionalTrimmedString(50),
    isPinned: z.boolean().optional(),
  })
  .strict();

const noteUpdateBodySchema = noteBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// Timer Preset Schemas
const timerPresetBodySchema = z
  .object({
    name: safeString("Name", 50),
    pomodoro: z.coerce.number().int().min(1).max(240),
    shortBreak: z.coerce.number().int().min(1).max(60),
    longBreak: z.coerce.number().int().min(1).max(120),
  })
  .strict();

// Tag Schemas
const tagBodySchema = z
  .object({
    name: safeString("Tag name", 35),
    color: optionalTrimmedString(30),
  })
  .strict();

// Chat Direct Message Schemas
const chatDirectMessageBodySchema = z
  .object({
    text: z.string().trim().min(1, "Message text is required").max(2000).optional(),
    content: z.string().trim().min(1, "Message text is required").max(2000).optional(),
  })
  .refine((data) => Boolean(data.text || data.content), {
    message: "Message text is required",
  })
  .transform((data) => ({
    ...data,
    text: data.text || data.content,
  }));


const friendIdParamSchema = z
  .object({
    friendId: objectId,
  })
  .strict();

module.exports = {
  adminFeedbackStatusBodySchema,
  adminUserStatusBodySchema,
  adminUsersQuerySchema,
  authSchemas,
  chatDirectMessageBodySchema,
  feedbackBodySchema,
  friendIdParamSchema,
  idParamSchema,
  aiChatBodySchema,
  aiRagQueryBodySchema,
  aiSynthesizeBodySchema,
  llmBodySchema,
  noteBodySchema,
  noteUpdateBodySchema,
  roomBodySchema,
  roomGoalBodySchema,
  roomIdOrSlugParamSchema,
  roomPinMessageParamSchema,
  sessionBodySchema,
  sessionQuerySchema,
  sessionUpdateBodySchema,
  spotifyCallbackSchema,
  studyProfileBodySchema,
  tagBodySchema,
  taskBodySchema,
  taskUpdateBodySchema,
  timerPresetBodySchema,
  workLogStopSchema,
};

