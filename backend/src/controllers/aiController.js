const asyncHandler = require("express-async-handler");
const { addWeeks } = require("date-fns");
const { aggregateUserStats } = require("../services/analytics/aggregator");
const {
  calculateProductivityScore,
} = require("../services/analytics/productivityScore");
const {
  generateInsights,
  parseInsightResponse,
  calculateExamReadinessAndBurnout,
} = require("../services/ai/insightEngine");
const { generateStudyPlan } = require("../services/ai/studyPlanner");
const { getRecommendations } = require("../services/ai/recommender");
const { analyzeFocusDropoff } = require("../services/analytics/focusDropoff");
const { processDocument } = require("../services/ai/documentProcessor");
const { generateEmbedding, generateEmbeddings } = require("../services/ai/vectorSearch");
const { askQuestion, generateStudySynthesis } = require("../services/ai/ragAssistant");
const { handleStudyChat, streamStudyChat } = require("../services/ai/chatAssistant");
const { generateWeeklyDigest } = require("../services/ai/weeklyDigestService");

// Models (only the controller touches the database)
const AiInsight = require("../models/AiInsight");
const User = require("../models/User");
const StudyPlan = require("../models/StudyPlan");
const Document = require("../models/Document");
const DocumentChunk = require("../models/DocumentChunk");
const { storage: firebaseStorage, isFirebaseConfigured } = require("../config/firebase");

const cache = require("../infrastructure/cache/cacheClient");

const CACHE_HOURS = 24;
// ~1,000 chars per chunk, so roughly a 150-page text PDF. Bounds embedding cost per upload.
const MAX_CHUNKS_PER_DOCUMENT = 400;

// @desc    Get aggregated analytics summary + productivity score
// @route   GET /api/ai/summary
// @access  Private
const getAnalyticsSummary = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days, 10) || 30;
  const stats = await aggregateUserStats(req.user._id, days);
  const score = calculateProductivityScore(stats, req.user.settings || {});

  res.json({
    stats,
    productivityScore: score.score,
    scoreBreakdown: score.breakdown,
  });
});

// @desc    Get AI-generated insights (cached 24h)
// @route   GET /api/ai/insights
// @access  Private
const getInsights = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Fetch profile for context & calculation
  const user = await User.findById(userId).select("studyProfile settings").lean();
  const profile = user?.studyProfile || {};

  // Aggregate + Score
  const stats = await aggregateUserStats(userId, 30);
  const scoreResult = calculateProductivityScore(stats, user?.settings || {});
  const metrics = calculateExamReadinessAndBurnout(stats, scoreResult, profile);

  // Check cache (allow explicit cache-bypass via ?refresh=true or ?force=true)
  const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
  const cached = forceRefresh
    ? null
    : await AiInsight.findOne({
        user: userId,
        expiresAt: { $gt: new Date() },
      })
        .sort({ generatedAt: -1 })
        .lean();

  if (cached) {
    res.locals.aiCached = true;
    return res.json({
      insights: cached.insights,
      recommendations: cached.recommendations,
      summary: cached.summary,
      prepAdvice: cached.prepAdvice || "Focus on active recall and peak-hour sessions.",
      productivityScore: cached.productivityScore,
      examReadinessScore: metrics.examReadinessScore,
      burnoutRisk: metrics.burnoutRisk,
      scoreBreakdown: cached.scoreBreakdown,
      stats: cached.stats,
      generatedAt: cached.generatedAt,
      fromCache: true,
    });
  }

  // Call AI service (pure LLM, no DB)
  let parsed;
  try {
    parsed = await generateInsights(stats, scoreResult, profile);
  } catch (err) {
    // LLM failed — try stale cache
    const stale = await AiInsight.findOne({ user: userId })
      .sort({ generatedAt: -1 })
      .lean();

    if (stale) {
      return res.json({
        insights: stale.insights,
        recommendations: stale.recommendations,
        summary: stale.summary,
        prepAdvice: stale.prepAdvice || "Focus on active recall and peak-hour sessions.",
        productivityScore: scoreResult.score,
        examReadinessScore: metrics.examReadinessScore,
        burnoutRisk: metrics.burnoutRisk,
        scoreBreakdown: scoreResult.breakdown,
        stats,
        generatedAt: stale.generatedAt,
        fromCache: true,
        stale: true,
      });
    }

    // No cache at all — return fallback
    parsed = parseInsightResponse("invalid", profile.stream);
  }

  // Save to cache
  const now = new Date();
  const expiresAt = new Date(now.getTime() + CACHE_HOURS * 60 * 60 * 1000);

  const saved = await AiInsight.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      insights: parsed.insights,
      recommendations: parsed.recommendations,
      summary: parsed.summary,
      prepAdvice: parsed.prepAdvice,
      productivityScore: scoreResult.score,
      scoreBreakdown: scoreResult.breakdown,
      stats,
      generatedAt: now,
      expiresAt,
    },
    { upsert: true, new: true },
  );

  res.json({
    insights: saved.insights,
    recommendations: saved.recommendations,
    summary: saved.summary,
    prepAdvice: saved.prepAdvice || parsed.prepAdvice,
    productivityScore: scoreResult.score,
    examReadinessScore: metrics.examReadinessScore,
    burnoutRisk: metrics.burnoutRisk,
    scoreBreakdown: scoreResult.breakdown,
    stats,
    generatedAt: saved.generatedAt,
    fromCache: false,
  });
});

// @desc    Get or generate AI study plan
// @route   GET /api/ai/study-plan
// @access  Private
const getStudyPlan = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Check for existing plan
  const existing = await StudyPlan.findOne({ user: userId })
    .sort({ generatedAt: -1 })
    .lean();

  if (existing) {
    res.locals.aiCached = true;
    return res.json({ plan: existing, fromCache: true });
  }

  // Fetch profile and stats, then call AI service
  const user = await User.findById(userId).select("studyProfile settings");
  const profile = user.studyProfile || {};
  const stats = await aggregateUserStats(userId, 30);

  let result;
  try {
    result = await generateStudyPlan(profile, stats);
  } catch (err) {
    console.error("[aiController] Error generating study plan:", err.message);
    return res.status(500).json({ plan: null, error: "Failed to generate study plan." });
  }

  if (result.error) {
    return res.status(result.weeks ? 200 : 400).json({ plan: null, error: result.error });
  }

  // Add dates and save
  const saved = await _saveStudyPlan(userId, result.weeks, profile);
  res.json({ plan: saved, fromCache: false });
});

// @desc    Regenerate AI study plan
// @route   POST /api/ai/study-plan
// @access  Private
const regenerateStudyPlan = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const user = await User.findById(userId).select("studyProfile settings");
  const profile = user.studyProfile || {};
  const stats = await aggregateUserStats(userId, 30);

  let result;
  try {
    result = await generateStudyPlan(profile, stats);
  } catch (err) {
    // LLM failed — return existing plan or error
    const fallback = await StudyPlan.findOne({ user: userId })
      .sort({ generatedAt: -1 })
      .lean();

    if (fallback) {
      return res.json({ plan: fallback, fromCache: true, stale: true });
    }
    return res.status(500).json({ plan: null, error: "Failed to generate study plan. Please try again later." });
  }

  if (result.error) {
    return res.status(result.weeks ? 200 : 400).json({ plan: null, error: result.error });
  }

  const saved = await _saveStudyPlan(userId, result.weeks, profile);
  res.json({ plan: saved, fromCache: false });
});

/**
 * Internal helper to date-stamp and persist a study plan.
 */
async function _saveStudyPlan(userId, weeks, profile) {
  const now = new Date();
  const weeksWithDates = weeks.map((week, i) => ({
    ...week,
    weekNumber: i + 1,
    startDate: addWeeks(now, i),
    endDate: addWeeks(now, i + 1),
  }));

  return StudyPlan.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      weeks: weeksWithDates,
      examDate: profile.examDate,
      totalWeeks: weeks.length,
      stream: profile.stream,
      subjects: (profile.subjects || []).map((s) => s.name),
      generatedAt: now,
    },
    { upsert: true, new: true },
  );
}

// @desc    Get rule-based recommendations (no LLM)
// @route   GET /api/ai/recommendations
// @access  Private
const getRecommendationsHandler = asyncHandler(async (req, res) => {
  const stats = await aggregateUserStats(req.user._id, 30);
  const result = getRecommendations(stats, req.user.settings || {});
  res.json(result);
});

// @desc    Get adaptive timer suggestions based on session history
// @route   GET /api/ai/adaptive-timer
// @access  Private
const getAdaptiveTimer = asyncHandler(async (req, res) => {
  const result = await analyzeFocusDropoff(req.user._id);
  res.json(result);
});

// @desc    Upload document for RAG
// @route   POST /api/ai/documents
// @access  Private
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  const userId = req.user._id;

  // 1. Parse PDF and chunk (pure function, no DB)
  let chunks;
  let pageCount;
  try {
    ({ chunks, pageCount } = await processDocument(req.file.buffer));
  } catch (err) {
    console.warn("[aiController] PDF parse failed:", err.message);
    res.status(400);
    throw new Error("Could not read this PDF. It may be corrupted or password-protected.");
  }

  if (chunks.length === 0) {
    res.status(422);
    throw new Error("No extractable text found. Scanned (image-only) PDFs are not supported yet.");
  }
  if (chunks.length > MAX_CHUNKS_PER_DOCUMENT) {
    res.status(422);
    throw new Error(`Document is too long (${chunks.length} sections; limit ${MAX_CHUNKS_PER_DOCUMENT}). Split it into smaller PDFs.`);
  }

  // 2. Embed every chunk BEFORE writing anything, so an AI outage can never
  //    leave a half-indexed document or chunks with made-up vectors.
  let embeddings;
  try {
    embeddings = await generateEmbeddings(chunks);
  } catch (err) {
    console.error("[aiController] Embedding failed during upload:", err.message);
    res.status(503);
    const unavailable = new Error("Document indexing is temporarily unavailable. Please try again in a few minutes.");
    unavailable.expose = true;
    throw unavailable;
  }

  // 3. Persist the document and its chunks; roll the document back if the
  //    chunk insert fails.
  const doc = await Document.create({
    user: userId,
    title: req.file.originalname.replace(/\.[^/.]+$/, ""),
    filename: req.file.originalname,
    size: req.file.size,
    pageCount,
  });

  try {
    await DocumentChunk.insertMany(
      chunks.map((content, chunkIndex) => ({
        document: doc._id,
        user: userId,
        chunkIndex,
        content,
        embedding: embeddings[chunkIndex],
      })),
    );
  } catch (err) {
    await Promise.allSettled([
      DocumentChunk.deleteMany({ document: doc._id }),
      Document.deleteOne({ _id: doc._id }),
    ]);
    throw err;
  }

  // Best-effort copy of the original file to Firebase Storage (not on the
  // request's critical path).
  if (isFirebaseConfigured && firebaseStorage) {
    try {
      // Path is derived from the document id so deleteDocument can find it
      // again, and keeps the user-supplied filename out of storage paths.
      const storageFile = firebaseStorage.bucket().file(storagePathFor(userId, doc._id));
      storageFile
        .save(req.file.buffer, { contentType: "application/pdf", resumable: false })
        .catch((err) => console.warn("[FirebaseStorage] Document upload failed:", err.message));
    } catch (storageErr) {
      console.warn("[FirebaseStorage] Storage bucket warning:", storageErr.message);
    }
  }

  res.status(201).json({
    documentId: doc._id,
    title: doc.title,
    chunksProcessed: chunks.length,
  });
});

const storagePathFor = (userId, documentId) => `study_docs/${userId}/${documentId}.pdf`;

// @desc    Delete a document, its chunks and its stored file
// @route   DELETE /api/ai/documents/:id
// @access  Private
const deleteDocument = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  // Scoped by owner: another user's id reads as "not found", not "forbidden",
  // so document ids can't be probed.
  const doc = await Document.findOne({ _id: req.params.id, user: userId });
  if (!doc) {
    res.status(404);
    throw new Error("Document not found");
  }

  await DocumentChunk.deleteMany({ document: doc._id, user: userId });
  await Document.deleteOne({ _id: doc._id });

  if (isFirebaseConfigured && firebaseStorage) {
    firebaseStorage
      .bucket()
      .file(storagePathFor(userId, doc._id))
      .delete({ ignoreNotFound: true })
      .catch((err) => console.warn("[FirebaseStorage] Document delete failed:", err.message));
  }

  res.json({ success: true, documentId: doc._id });
});

// @desc    Get all user documents
// @route   GET /api/ai/documents
// @access  Private
const getDocuments = asyncHandler(async (req, res) => {
  const docs = await Document.find({ user: req.user._id }).sort({ uploadedAt: -1 });
  res.json({ documents: docs });
});

/**
 * Internal helper to perform vector search via MongoDB Atlas.
 */
async function _searchSimilarChunks(query, userId, topK = 5) {
  try {
    // Embedding inside the try: if the AI provider is down, keyword search
    // below still returns something useful.
    const queryEmbedding = await generateEmbedding(query);
    // NOTE: This requires a search index named "vector_index" created in Atlas
    const results = await DocumentChunk.aggregate([
      {
        $vectorSearch: {
          index: "vector_index",
          path: "embedding",
          queryVector: queryEmbedding,
          numCandidates: topK * 10,
          limit: topK,
          filter: { user: { $eq: userId } },
        }
      },
      {
        $project: {
          content: 1,
          score: { $meta: "vectorSearchScore" }
        }
      }
    ]);

    if (results && results.length > 0) {
      return results;
    }
  } catch (err) {
    console.warn("Atlas Vector Search unavailable, falling back to keyword search:", err.message);
  }

  // Fallback for local MongoDB / standard deployments without Atlas Vector Search
  try {
    // Escape user input: a query containing "(" or "*" must not become an
    // invalid (or catastrophically slow) regex.
    const escape = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const keywords = (query || "").split(/\s+/).filter((w) => w.length > 2).map(escape);
    const regexPattern = keywords.length > 0 ? keywords.join("|") : escape(query || "");
    const fallbackChunks = await DocumentChunk.find({
      user: userId,
      ...(regexPattern ? { content: { $regex: regexPattern, $options: "i" } } : {}),
    })
      .limit(topK)
      .select("content")
      .lean();

    return fallbackChunks;
  } catch (fallbackErr) {
    console.error("Local chunk search fallback error:", fallbackErr.message);
    return [];
  }
}

// @desc    Ask a question based on uploaded documents
// @route   POST /api/ai/rag/query
// @access  Private
const queryRag = asyncHandler(async (req, res) => {
  const { query } = req.body;
  if (!query) {
    res.status(400);
    throw new Error("Query is required");
  }

  // Fetch chunks from DB, then pass to pure AI function
  const chunks = await _searchSimilarChunks(query, req.user._id, 5);
  const result = await askQuestion(query, chunks);
  res.json(result);
});

// @desc    Generate a structured study synthesis based on uploaded documents
// @route   POST /api/ai/rag/synthesize
// @access  Private
const getStudySynthesis = asyncHandler(async (req, res) => {
  const { topic } = req.body;

  // Fetch chunks from DB, then pass to pure AI function
  const searchQuery = topic || "core principles key concepts theorems formulas definitions";
  const chunks = await _searchSimilarChunks(searchQuery, req.user._id, 6);
  const result = await generateStudySynthesis(chunks, topic);
  res.json(result);
});

// @desc    General chat about study preparation and analytics
// @route   POST /api/ai/chat
// @access  Private
const studyChat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    res.status(400);
    throw new Error("Message is required");
  }

  const contextData = await loadChatContext(req.user._id);
  const result = await handleStudyChat(message, history || [], contextData);
  res.json(result);
});

/** Profile, recent stats and current plan: the context every chat reply uses. */
async function loadChatContext(userId) {
  const [stats, user, studyPlan] = await Promise.all([
    aggregateUserStats(userId, 30),
    User.findById(userId).select("studyProfile").lean(),
    StudyPlan.findOne({ user: userId }).sort({ generatedAt: -1 }).lean(),
  ]);
  return { stats, studyProfile: user?.studyProfile || null, studyPlan };
}

// @desc    Study chat, streamed as Server-Sent Events
// @route   POST /api/ai/chat/stream
// @access  Private
//
// Events:  data: {"delta":"..."}   text chunk (repeated)
//          event: done              reply finished
//          event: error             reply interrupted after it started
const studyChatStream = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  const contextData = await loadChatContext(req.user._id);

  res.status(200);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no"); // stop proxies from buffering the stream
  res.flushHeaders();

  // Stop generating (and paying for tokens) if the student closes the chat.
  let clientGone = false;
  res.on("close", () => {
    clientGone = !res.writableEnded;
  });

  const send = (event, data) => {
    if (event) res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    for await (const delta of streamStudyChat(message, history || [], contextData)) {
      if (clientGone) break;
      send(null, { delta });
    }
    if (!clientGone) send("done", {});
  } catch (err) {
    console.warn("[aiController] chat stream interrupted:", err.message);
    if (!clientGone) send("error", { message: "The reply was interrupted. Please try again." });
  }
  res.end();
});

// @desc    Get AI-generated weekly performance digest
// @route   GET /api/ai/weekly-digest
// @access  Private
const DIGEST_CACHE_SECONDS = 6 * 60 * 60;

const getWeeklyDigest = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cacheKey = `ai:digest:${userId}`;

  // Every dashboard visit used to trigger a fresh LLM call.
  const cached = await cache.get(cacheKey).catch(() => null);
  if (cached) {
    res.locals.aiCached = true;
    return res.json(cached);
  }

  const user = await User.findById(userId).select("studyProfile settings").lean();
  const digest = await generateWeeklyDigest(userId, user?.settings || {}, user?.studyProfile || {});

  if (digest.aiGenerated) {
    await cache.set(cacheKey, digest, DIGEST_CACHE_SECONDS).catch(() => {});
  } else {
    // Rule-based fallback: no model was reached, so don't bill the quota and
    // don't cache it — the next visit should retry the AI.
    res.locals.aiCached = true;
  }
  res.json(digest);
});

module.exports = {
  getAnalyticsSummary,
  getInsights,
  getStudyPlan,
  regenerateStudyPlan,
  getRecommendationsHandler,
  getAdaptiveTimer,
  uploadDocument,
  getDocuments,
  deleteDocument,
  queryRag,
  getStudySynthesis,
  studyChat,
  studyChatStream,
  getWeeklyDigest,
};
