/**
 * LLM Service — Professional Gemini API Integration
 *
 * Features:
 *   • @google/genai SDK (GA, replaces deprecated @google/generative-ai)
 *   • Singleton client — one instance for the app lifecycle
 *   • JSON mode — `responseMimeType: "application/json"` for structured outputs
 *   • System instructions — separated from user prompts (lower token cost)
 *   • Safety settings — prevents unnecessary content blocks for educational content
 *   • Retry with exponential backoff — handles 429 / 503 gracefully
 *   • Token usage logging — cost visibility per request
 *   • Embedding support — shared client for embedding calls
 */

const { GoogleGenAI } = require("@google/genai");
const { getBreaker } = require("../infrastructure/resilience/circuitBreaker");

// Trips after half of the last 10 calls fail or time out, and stays OPEN for
// 30s before probing again. During that window callers get CircuitOpenError
// immediately instead of queuing behind a 5s timeout each — which, at even
// modest concurrency, is what turns "Gemini is slow" into "the whole API is
// unresponsive" as every worker thread blocks on the same dying upstream.
const geminiBreaker = getBreaker("gemini", {
  timeoutMs: 5000,
  failureThreshold: 0.5,
  windowSize: 10,
  resetTimeoutMs: 30000,
});

// Singleton Client
let _client = null;

function getClient() {
  if (!_client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not set. Add it to your .env file.",
      );
    }
    _client = new GoogleGenAI({ apiKey });
  }
  return _client;
}

// Default Configuration
const DEFAULT_MODEL = process.env.DEFAULT_LLM_MODEL || "gemini-3.8-flash";
const DEFAULT_EMBEDDING_MODEL = process.env.DEFAULT_EMBEDDING_MODEL || "gemini-embedding-001";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

// Safety settings — tuned for educational/productivity content
const SAFETY_SETTINGS = [
  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
];

// Retry Helper
//
// Each attempt runs through the circuit breaker individually (not the whole
// retry loop): that keeps the breaker's 5s timeout meaningful as a per-call
// deadline rather than a budget that a 3-attempt exponential backoff would
// blow through on its own. If the breaker is OPEN, execute() rejects with
// CircuitOpenError immediately — that is deliberately NOT in the retryable
// list below, so an open circuit fails fast instead of burning all 3 retries
// (and their backoff sleeps) against an upstream we already know is down.
async function withRetry(fn, retries = MAX_RETRIES) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await geminiBreaker.execute(fn);
    } catch (err) {
      const isRetryable =
        err.code !== "CIRCUIT_OPEN" &&
        (err.status === 429 ||
          err.status === 503 ||
          err.code === "CIRCUIT_TIMEOUT" ||
          err.message?.includes("RESOURCE_EXHAUSTED") ||
          err.message?.includes("UNAVAILABLE"));

      if (!isRetryable || attempt === retries) {
        throw err;
      }

      const delay = BASE_DELAY_MS * Math.pow(2, attempt) + Math.random() * 500;
      console.warn(
        `[LLM] Retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${retries}) — ${err.message}`,
      );
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

// Token Usage Logger
function logUsage(label, response) {
  const usage = response?.usageMetadata;
  if (usage) {
    console.log(
      `[LLM:${label}] Tokens — prompt: ${usage.promptTokenCount ?? "?"}, ` +
      `completion: ${usage.candidatesTokenCount ?? "?"}, ` +
      `total: ${usage.totalTokenCount ?? "?"}`,
    );
  }
}

// Generate (Text Output)
/**
 * Generate text from a prompt.
 *
 * @param {string} prompt
 * @param {Object} [options] 
 * @param {string} [options.model]            
 * @param {string} [options.systemInstruction] 
 * @param {number} [options.maxOutputTokens]
 * @param {number} [options.temperature]
 * @param {string} [options.label]
 * @returns {Promise<string>}
 */
const { aiProviderFactory } = require("./ai/providers/aiProviderFactory");

// Generate (Text Output)
async function generate(prompt, options = {}) {
  const provider = aiProviderFactory.getProvider();
  return provider.generate(prompt, options);
}

// Generate JSON (Structured Output)
async function generateJSON(prompt, options = {}) {
  const provider = aiProviderFactory.getProvider();
  return provider.generateJSON(prompt, options);
}

// Generate Embedding
async function generateEmbedding(text, model) {
  const provider = aiProviderFactory.getProvider();
  return provider.generateEmbedding(text, model);
}

/**
 * Runs a call with a fallback for when the provider fails
 */
async function withGeminiFallback(fn, fallback) {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[LLM] Falling back after provider failure: ${err.message}`);
    return fallback(err);
  }
}

function getCircuitStatus() {
  const provider = aiProviderFactory.getProvider();
  return typeof provider.getCircuitStatus === "function"
    ? provider.getCircuitStatus()
    : { state: "CLOSED" };
}

module.exports = {
  generate,
  generateJSON,
  generateEmbedding,
  getClient,
  withGeminiFallback,
  getCircuitStatus,
  aiProviderFactory,
};

