const { GoogleGenAI } = require("@google/genai");
const BaseAIProvider = require("./baseAIProvider");
const { AIProviderError, parseJSONOutput, nextWithin, STREAM_IDLE_TIMEOUT_MS } = require("./errors");
const { getBreaker } = require("../../../infrastructure/resilience/circuitBreaker");

const SAFETY_SETTINGS = [
  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
];

// Statuses that mean "this model can't serve right now, try another one".
// 404 is included because Google retires model IDs: a stale configured model
// should fall through to the next one instead of taking every feature down.
const UNAVAILABLE_STATUSES = new Set([404, 408, 429, 500, 502, 503, 504]);
const BLOCKED_FINISH_REASONS = new Set(["SAFETY", "RECITATION", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII"]);

// Floor for the output budget. Newer Gemini models may spend part of it on
// internal reasoning, and prompts already control the visible length; the cap
// exists to stop runaways, not to shape answers.
const MIN_OUTPUT_TOKENS = 4096;
const EMBED_BATCH_LIMIT = 100;

function csv(value) {
  return (value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalize(vector) {
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return norm > 0 ? vector.map((v) => v / norm) : vector;
}

class GeminiProvider extends BaseAIProvider {
  /**
   * @param {object} [opts]
   * @param {string} [opts.apiKey]
   * @param {string[]} [opts.models]       ordered: primary first
   * @param {string} [opts.embeddingModel]
   * @param {number} [opts.embeddingDimensions]
   * @param {number} [opts.timeoutMs]      per model call
   * @param {object} [opts.client]         injected GoogleGenAI-like client (tests)
   */
  constructor(opts = {}) {
    super("gemini");
    const env = process.env;
    this.apiKey = opts.apiKey ?? env.GEMINI_API_KEY;
    const primary = env.GEMINI_MODEL || env.DEFAULT_LLM_MODEL || "gemini-3.5-flash";
    const fallbacks = env.GEMINI_FALLBACK_MODELS !== undefined
      ? csv(env.GEMINI_FALLBACK_MODELS)
      : ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
    this.models = opts.models ?? [...new Set([primary, ...fallbacks])];
    this.embeddingModel =
      opts.embeddingModel ?? (env.GEMINI_EMBEDDING_MODEL || env.DEFAULT_EMBEDDING_MODEL || "gemini-embedding-001");
    this.embeddingDimensions = opts.embeddingDimensions ?? (parseInt(env.EMBEDDING_DIMENSIONS, 10) || 768);
    this.timeoutMs = opts.timeoutMs ?? (parseInt(env.AI_TIMEOUT_MS, 10) || 25000);
    this.client = opts.client ?? null;
    this.retiredModels = new Set();
  }

  isConfigured() {
    return !this.authFailed && Boolean(this.client || this.apiKey);
  }

  supportsEmbeddings() {
    return true;
  }

  getClient() {
    if (!this.client) {
      if (!this.apiKey) {
        throw new AIProviderError("config", "GEMINI_API_KEY is not set", { provider: this.name });
      }
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }
    return this.client;
  }

  breakerFor(key, timeoutMs) {
    return getBreaker(`gemini:${key}`, {
      timeoutMs,
      failureThreshold: 0.5,
      windowSize: 10,
      resetTimeoutMs: 30000,
    });
  }

  toProviderError(err, model) {
    if (err instanceof AIProviderError) return err;
    const meta = { provider: this.name, model, status: err.status, cause: err };
    if (err.code === "CIRCUIT_OPEN" || err.code === "CIRCUIT_TIMEOUT") {
      return new AIProviderError("unavailable", err.message, meta);
    }
    // Gemini reports an invalid key as 400 "API key not valid", or 401/403.
    if (err.status === 401 || err.status === 403 || /API key not valid/i.test(err.message || "")) {
      this.authFailed = true;
      console.error(`[LLM:gemini] authentication failed (${err.status}); disabling Gemini until restart — check GEMINI_API_KEY`);
      return new AIProviderError("config", `Gemini ${err.status}: ${err.message}`, meta);
    }
    if (typeof err.status === "number") {
      return UNAVAILABLE_STATUSES.has(err.status)
        ? new AIProviderError("unavailable", `Gemini ${err.status}: ${err.message}`, meta)
        : new AIProviderError("config", `Gemini ${err.status}: ${err.message}`, meta);
    }
    // No HTTP status: network failure, DNS, aborted socket.
    return new AIProviderError("unavailable", `Gemini request failed: ${err.message}`, meta);
  }

  logUsage(label, model, response) {
    const u = response?.usageMetadata;
    if (!u) return;
    console.log(
      `[LLM:gemini:${label}] model=${model} prompt=${u.promptTokenCount ?? "?"} ` +
        `output=${u.candidatesTokenCount ?? "?"} thoughts=${u.thoughtsTokenCount ?? 0}`,
    );
  }

  extractText(response, model) {
    const meta = { provider: this.name, model };
    const blockReason = response?.promptFeedback?.blockReason;
    if (blockReason) throw new AIProviderError("blocked", `Prompt blocked: ${blockReason}`, meta);

    const finish = response?.candidates?.[0]?.finishReason;
    if (finish === "MAX_TOKENS") throw new AIProviderError("truncated", "Output hit the token limit", meta);
    if (BLOCKED_FINISH_REASONS.has(finish)) throw new AIProviderError("blocked", `Output blocked: ${finish}`, meta);

    const text = response?.text;
    if (typeof text !== "string" || !text.trim()) {
      throw new AIProviderError("invalid_output", "Gemini returned an empty response", meta);
    }
    return text;
  }

  /**
   * Try each model in order. Unavailable models (overloaded, retired, timed
   * out) fall through to the next; any other failure stops the chain because
   * a different Gemini model would fail the same way.
   */
  async runOnModels(label, buildRequest, explicitModel = null) {
    const client = this.getClient();
    let lastError = null;

    const candidates = explicitModel && !this.retiredModels.has(explicitModel)
      ? [...new Set([explicitModel, ...this.models])]
      : this.models;

    for (const model of candidates) {
      if (this.retiredModels.has(model)) continue;
      try {
        const response = await this.breakerFor(model, this.timeoutMs).execute(() =>
          client.models.generateContent(buildRequest(model)),
        );
        this.logUsage(label, model, response);
        return { response, model };
      } catch (err) {
        const error = this.toProviderError(err, model);
        if (error.status === 404) {
          this.retiredModels.add(model);
          console.error(`[LLM:gemini] model "${model}" not found (retired?) — skipping it from now on`);
        }
        if (error.kind !== "unavailable") throw error;
        console.warn(`[LLM:gemini:${label}] ${model} unavailable, trying next model — ${error.message}`);
        lastError = error;
      }
    }
    throw lastError ?? new AIProviderError("unavailable", "No Gemini model available", { provider: this.name });
  }

  buildConfig(options, extra = {}) {
    const config = {
      maxOutputTokens: Math.max(options.maxOutputTokens || options.max_tokens || 0, MIN_OUTPUT_TOKENS),
      temperature: options.temperature ?? 0.4,
      safetySettings: SAFETY_SETTINGS,
      ...extra,
    };
    if (options.systemInstruction) config.systemInstruction = options.systemInstruction;
    return config;
  }

  async generate(prompt, options = {}) {
    const config = this.buildConfig(options);
    const { response, model } = await this.runOnModels(
      options.label || "text",
      (m) => ({
        model: m,
        contents: prompt,
        config,
      }),
      options.model
    );
    return this.extractText(response, model);
  }

  async generateJSON(prompt, options = {}) {
    const config = this.buildConfig(options, {
      temperature: options.temperature ?? 0.3,
      responseMimeType: "application/json",
    });
    const { response, model } = await this.runOnModels(
      options.label || "json",
      (m) => ({
        model: m,
        contents: prompt,
        config,
      }),
      options.model
    );
    return parseJSONOutput(this.extractText(response, model), { provider: this.name, model });
  }

  /**
   * Stream text. Model fallback applies only until the first chunk arrives —
   * after that the student has already seen text, so a failure ends the
   * stream instead of silently restarting on another model.
   */
  async *generateStream(prompt, options = {}) {
    const client = this.getClient();
    const config = this.buildConfig(options);
    const label = options.label || "stream";
    let opened = null;
    let lastError = null;

    const candidates = options.model && !this.retiredModels.has(options.model)
      ? [...new Set([options.model, ...this.models])]
      : this.models;

    for (const model of candidates) {
      if (this.retiredModels.has(model)) continue;
      try {
        opened = await this.breakerFor(model, this.timeoutMs).execute(async () => {
          const stream = await client.models.generateContentStream({ model, contents: prompt, config });
          const iterator = stream[Symbol.asyncIterator]();
          const first = await iterator.next();
          return { iterator, first, model };
        });
        break;
      } catch (err) {
        const error = this.toProviderError(err, model);
        if (error.status === 404) this.retiredModels.add(model);
        if (error.kind !== "unavailable") throw error;
        console.warn(`[LLM:gemini:${label}] ${model} unavailable for streaming, trying next model — ${error.message}`);
        lastError = error;
      }
    }
    if (!opened) {
      throw lastError ?? new AIProviderError("unavailable", "No Gemini model available", { provider: this.name });
    }

    const { iterator, model } = opened;
    let result = opened.first;
    let produced = false;
    let last = null;
    try {
      while (!result.done) {
        last = result.value;
        const text = last?.text;
        if (text) {
          produced = true;
          yield text;
        }
        result = await nextWithin(iterator, STREAM_IDLE_TIMEOUT_MS, { provider: this.name, model });
      }
    } catch (err) {
      throw this.toProviderError(err, model);
    } finally {
      if (!result.done) iterator.return?.().catch(() => {});
    }

    this.logUsage(label, model, last);
    const finish = last?.candidates?.[0]?.finishReason;
    if (!produced) {
      // Nothing reached the user yet, so the chain may still fall back.
      this.extractText(last, model);
      throw new AIProviderError("invalid_output", "Gemini stream produced no text", { provider: this.name, model });
    }
    if (finish && finish !== "STOP") {
      console.warn(`[LLM:gemini:${label}] stream ended early: ${finish}`);
    }
  }

  /**
   * Embed many texts. Vectors are pinned to `embeddingDimensions` (768) to
   * match the Atlas vector index, and normalized because Gemini only returns
   * unit vectors at its native 3072 dimensions.
   */
  async generateEmbeddings(texts) {
    const client = this.getClient();
    const model = this.embeddingModel;
    const breaker = this.embedBreaker();
    const vectors = [];

    for (let i = 0; i < texts.length; i += EMBED_BATCH_LIMIT) {
      const batch = texts.slice(i, i + EMBED_BATCH_LIMIT);
      let response;
      try {
        response = await breaker.execute(() =>
          client.models.embedContent({
            model,
            contents: batch,
            config: { outputDimensionality: this.embeddingDimensions },
          }),
        );
      } catch (err) {
        throw this.toProviderError(err, model);
      }
      const embeddings = response?.embeddings || [];
      if (embeddings.length !== batch.length) {
        throw new AIProviderError("invalid_output", `Expected ${batch.length} embeddings, got ${embeddings.length}`, {
          provider: this.name,
          model,
        });
      }
      for (const e of embeddings) {
        if (!Array.isArray(e.values) || e.values.length !== this.embeddingDimensions) {
          throw new AIProviderError("invalid_output", "Embedding has unexpected dimensions", { provider: this.name, model });
        }
        vectors.push(normalize(e.values));
      }
    }
    return vectors;
  }

  async generateEmbedding(text) {
    const [vector] = await this.generateEmbeddings([text]);
    return vector;
  }

  embedBreaker() {
    return this.breakerFor("embed", 20000);
  }

  getCircuitStatus() {
    const status = Object.fromEntries(this.models.map((m) => [m, this.breakerFor(m, this.timeoutMs).snapshot()]));
    status.embed = this.embedBreaker().snapshot();
    return status;
  }
}

module.exports = GeminiProvider;
