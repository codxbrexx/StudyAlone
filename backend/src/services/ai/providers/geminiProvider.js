const { GoogleGenAI } = require("@google/genai");
const BaseAIProvider = require("./baseAIProvider");
const { getBreaker } = require("../../../infrastructure/resilience/circuitBreaker");

const DEFAULT_MODEL = process.env.DEFAULT_LLM_MODEL || "gemini-3.8-flash";
const DEFAULT_EMBEDDING_MODEL = process.env.DEFAULT_EMBEDDING_MODEL || "gemini-embedding-001";
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

const SAFETY_SETTINGS = [
  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
];

/**
 * Gemini AI Provider Implementation (Concrete Strategy)
 */
class GeminiProvider extends BaseAIProvider {
  constructor(apiKey = process.env.GEMINI_API_KEY) {
    super("gemini");
    this.apiKey = apiKey;
    this.client = null;
    this.breaker = getBreaker("gemini", {
      timeoutMs: 5000,
      failureThreshold: 0.5,
      windowSize: 10,
      resetTimeoutMs: 30000,
    });
  }

  getClient() {
    if (!this.client) {
      if (!this.apiKey) {
        throw new Error("GEMINI_API_KEY is not set. Add it to your .env file.");
      }
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }
    return this.client;
  }

  async withRetry(fn, retries = MAX_RETRIES) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await this.breaker.execute(fn);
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
          `[LLM:Gemini] Retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${retries}) — ${err.message}`
        );
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  logUsage(label, response) {
    const usage = response?.usageMetadata;
    if (usage) {
      console.log(
        `[LLM:${label}] Tokens — prompt: ${usage.promptTokenCount ?? "?"}, ` +
          `completion: ${usage.candidatesTokenCount ?? "?"}, ` +
          `total: ${usage.totalTokenCount ?? "?"}`
      );
    }
  }

  async generate(prompt, options = {}) {
    const client = this.getClient();
    const model = options.model || DEFAULT_MODEL;

    const config = {
      maxOutputTokens: options.maxOutputTokens || options.max_tokens || 512,
      temperature: options.temperature ?? 0.4,
      safetySettings: SAFETY_SETTINGS,
    };

    if (options.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }

    return this.withRetry(async () => {
      const response = await client.models.generateContent({
        model,
        contents: prompt,
        config,
      });

      this.logUsage(options.label || model, response);
      return response.text;
    });
  }

  async generateJSON(prompt, options = {}) {
    const client = this.getClient();
    const model = options.model || DEFAULT_MODEL;

    const config = {
      maxOutputTokens: options.maxOutputTokens || options.max_tokens || 512,
      temperature: options.temperature ?? 0.3,
      responseMimeType: "application/json",
      safetySettings: SAFETY_SETTINGS,
    };

    if (options.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }

    return this.withRetry(async () => {
      const response = await client.models.generateContent({
        model,
        contents: prompt,
        config,
      });

      this.logUsage(options.label || `${model}:json`, response);
      const text = response.text;

      try {
        return JSON.parse(text);
      } catch {
        console.error("[LLM:Gemini] JSON mode returned unparseable text:", text?.substring(0, 200));
        throw new Error("LLM returned invalid JSON despite JSON mode.");
      }
    });
  }

  async generateEmbedding(text, model) {
    const client = this.getClient();
    const embeddingModel = model || DEFAULT_EMBEDDING_MODEL;

    return this.withRetry(async () => {
      const response = await client.models.embedContent({
        model: embeddingModel,
        contents: text,
      });
      return response.embeddings[0].values;
    });
  }

  getCircuitStatus() {
    return this.breaker.snapshot();
  }
}

module.exports = GeminiProvider;
