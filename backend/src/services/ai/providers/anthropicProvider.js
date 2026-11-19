const Anthropic = require("@anthropic-ai/sdk");
const BaseAIProvider = require("./baseAIProvider");
const { AIProviderError, parseJSONOutput, nextWithin, STREAM_IDLE_TIMEOUT_MS } = require("./errors");
const { getBreaker } = require("../../../infrastructure/resilience/circuitBreaker");

// Non-streaming requests: keep max_tokens high enough that adaptive thinking
// never starves the visible answer. Prompts control the actual answer length.
const MIN_MAX_TOKENS = 16000;
const UNAVAILABLE_STATUSES = new Set([404, 408, 429, 500, 502, 503, 504, 529]);

const JSON_INSTRUCTION =
  "Respond with a single valid JSON object only: no prose before or after it and no code fences.";

/**
 * Claude provider (text + JSON generation; Claude has no embeddings endpoint,
 * so embeddings always come from Gemini).
 *
 * Thinking is adaptive by default on current models and is not configurable
 * off; `effort` is the depth/latency control. Sampling params (temperature) are
 * rejected by the current API, so callers' `temperature` is ignored here.
 */
/** Advance a stream to its next text delta; null when the stream ends. */
async function nextTextDelta(iterator) {
  for (;;) {
    const { value: event, done } = await nextWithin(iterator, STREAM_IDLE_TIMEOUT_MS, { provider: "anthropic" });
    if (done) return null;
    if (event.type === "content_block_delta" && event.delta?.type === "text_delta" && event.delta.text) {
      return event.delta.text;
    }
  }
}

class AnthropicProvider extends BaseAIProvider {
  /**
   * @param {object} [opts]
   * @param {string} [opts.apiKey]
   * @param {string} [opts.model]
   * @param {string} [opts.effort]     low | medium | high | xhigh | max
   * @param {number} [opts.timeoutMs]
   * @param {object} [opts.client]     injected Anthropic-like client (tests)
   */
  constructor(opts = {}) {
    super("anthropic");
    const env = process.env;
    this.apiKey = opts.apiKey ?? env.ANTHROPIC_API_KEY;
    this.model = opts.model ?? (env.ANTHROPIC_MODEL || "claude-opus-5-5");
    this.effort = opts.effort ?? (env.ANTHROPIC_EFFORT || "low");
    this.timeoutMs = opts.timeoutMs ?? (parseInt(env.AI_TIMEOUT_MS, 10) || 25000);
    this.client = opts.client ?? null;
    this.breaker = getBreaker(`anthropic:${this.model}`, {
      timeoutMs: this.timeoutMs,
      failureThreshold: 0.5,
      windowSize: 10,
      resetTimeoutMs: 30000,
    });
  }

  isConfigured() {
    return !this.authFailed && Boolean(this.client || this.apiKey);
  }

  supportsEmbeddings() {
    return false;
  }

  getClient() {
    if (!this.client) {
      if (!this.apiKey) {
        throw new AIProviderError("config", "ANTHROPIC_API_KEY is not set", { provider: this.name });
      }
      // The breaker owns the deadline and the fallback chain owns retries, so
      // keep the SDK's own retry loop short to bound total latency.
      this.client = new Anthropic({ apiKey: this.apiKey, timeout: this.timeoutMs, maxRetries: 1 });
    }
    return this.client;
  }

  toProviderError(err) {
    if (err instanceof AIProviderError) return err;
    const meta = { provider: this.name, model: this.model, status: err.status, cause: err };
    if (err.code === "CIRCUIT_OPEN" || err.code === "CIRCUIT_TIMEOUT") {
      return new AIProviderError("unavailable", err.message, meta);
    }
    // Typed SDK errors, most specific first. Connection errors carry no status.
    if (err instanceof Anthropic.APIConnectionError) {
      return new AIProviderError("unavailable", `Claude connection failed: ${err.message}`, meta);
    }
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      // A bad key won't fix itself: stop sending every request to it.
      this.authFailed = true;
      console.error(`[LLM:anthropic] authentication failed (${err.status}); disabling Claude until restart — check ANTHROPIC_API_KEY`);
      return new AIProviderError("config", `Claude ${err.status}: ${err.message}`, meta);
    }
    if (err instanceof Anthropic.APIError && typeof err.status === "number") {
      return UNAVAILABLE_STATUSES.has(err.status)
        ? new AIProviderError("unavailable", `Claude ${err.status}: ${err.message}`, meta)
        : new AIProviderError("config", `Claude ${err.status}: ${err.message}`, meta);
    }
    return new AIProviderError("unavailable", `Claude request failed: ${err.message}`, meta);
  }

  buildParams(prompt, options, { json }) {
    const system = [options.systemInstruction, json ? JSON_INSTRUCTION : null].filter(Boolean).join("\n\n");
    const params = {
      model: this.model,
      max_tokens: Math.max(options.maxOutputTokens || options.max_tokens || 0, MIN_MAX_TOKENS),
      output_config: { effort: this.effort },
      // If Claude's safety classifier declines, the API reruns the request on
      // a fallback model inside the same call instead of returning a refusal.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content: prompt }],
    };
    if (system) params.system = system;
    return params;
  }

  async complete(prompt, options, { json }) {
    const client = this.getClient();
    const params = this.buildParams(prompt, options, { json });

    let response;
    try {
      response = await this.breaker.execute(() => client.beta.messages.create(params));
    } catch (err) {
      throw this.toProviderError(err);
    }

    const meta = { provider: this.name, model: response.model || this.model };
    const u = response.usage || {};
    console.log(
      `[LLM:anthropic:${options.label || (json ? "json" : "text")}] model=${meta.model} ` +
        `input=${u.input_tokens ?? "?"} output=${u.output_tokens ?? "?"} stop=${response.stop_reason}`,
    );

    if (response.stop_reason === "refusal") {
      throw new AIProviderError("blocked", `Claude declined (${response.stop_details?.category ?? "unspecified"})`, meta);
    }
    if (response.stop_reason === "max_tokens") {
      throw new AIProviderError("truncated", "Output hit the token limit", meta);
    }

    const text = (response.content || [])
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");
    if (!text.trim()) throw new AIProviderError("invalid_output", "Claude returned an empty response", meta);
    return { text, meta };
  }

  async generate(prompt, options = {}) {
    const { text } = await this.complete(prompt, options, { json: false });
    return text;
  }

  async *generateStream(prompt, options = {}) {
    const client = this.getClient();
    const params = this.buildParams(prompt, options, { json: false });
    const label = options.label || "stream";

    // Wait for the first text delta under the breaker's deadline; adaptive
    // thinking happens before it. Until then the chain may still fall back.
    let stream;
    let iterator;
    let first;
    try {
      ({ stream, iterator, first } = await this.breaker.execute(async () => {
        const s = client.beta.messages.stream(params);
        const it = s[Symbol.asyncIterator]();
        const text = await nextTextDelta(it);
        return { stream: s, iterator: it, first: text };
      }));
    } catch (err) {
      throw this.toProviderError(err);
    }

    let produced = false;
    try {
      let text = first;
      while (text !== null) {
        produced = true;
        yield text;
        text = await nextTextDelta(iterator);
      }
    } catch (err) {
      stream.abort?.(); // stop the upstream request; we're no longer reading it
      throw this.toProviderError(err);
    }

    const message = await stream.finalMessage();
    const u = message.usage || {};
    console.log(
      `[LLM:anthropic:${label}] model=${message.model} input=${u.input_tokens ?? "?"} ` +
        `output=${u.output_tokens ?? "?"} stop=${message.stop_reason}`,
    );
    const meta = { provider: this.name, model: message.model || this.model };
    if (!produced) {
      if (message.stop_reason === "refusal") throw new AIProviderError("blocked", "Claude declined", meta);
      throw new AIProviderError("invalid_output", "Claude stream produced no text", meta);
    }
    if (message.stop_reason === "max_tokens" || message.stop_reason === "refusal") {
      console.warn(`[LLM:anthropic:${label}] stream ended early: ${message.stop_reason}`);
    }
  }

  async generateJSON(prompt, options = {}) {
    const { text, meta } = await this.complete(prompt, options, { json: true });
    return parseJSONOutput(text, meta);
  }

  async generateEmbeddings() {
    throw new AIProviderError("config", "Claude does not provide embeddings", { provider: this.name });
  }

  async generateEmbedding() {
    return this.generateEmbeddings();
  }

  getCircuitStatus() {
    return { [this.model]: this.breaker.snapshot() };
  }
}

module.exports = AnthropicProvider;
