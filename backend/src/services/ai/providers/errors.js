/**
 * One error type for every AI provider, so the fallback chain can decide what
 * to do without knowing which SDK produced the failure.
 *
 * kind:
 *   unavailable    – 429, 5xx, timeout, network, or model not found/retired.
 *                    Worth trying the next model and the next provider.
 *   truncated      – output hit the token limit before finishing.
 *   blocked        – safety block / refusal.
 *   invalid_output – response was not the JSON we asked for.
 *   config         – missing key or operation not supported by this provider.
 */
class AIProviderError extends Error {
  constructor(kind, message, { provider, model, status, cause } = {}) {
    super(message);
    this.name = "AIProviderError";
    this.kind = kind;
    this.provider = provider;
    this.model = model;
    this.status = status;
    if (cause) this.cause = cause;
  }
}

/** Raised when no configured provider can serve a request. */
class AIUnavailableError extends AIProviderError {
  constructor(message = "AI is temporarily unavailable", opts = {}) {
    super("unavailable", message, opts);
    this.name = "AIUnavailableError";
  }
}

/**
 * Parse model output as JSON. Tolerates a ```json fence or leading prose,
 * which Claude may add when JSON is requested through the prompt only.
 */
function parseJSONOutput(text, meta = {}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new AIProviderError("invalid_output", "Model returned an empty response", meta);
  }
  const trimmed = text.trim();
  const candidates = [trimmed];

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) candidates.push(fenced[1].trim());

  const start = trimmed.search(/[[{]/);
  const end = Math.max(trimmed.lastIndexOf("}"), trimmed.lastIndexOf("]"));
  if (start !== -1 && end > start) candidates.push(trimmed.slice(start, end + 1));

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // try the next candidate
    }
  }
  throw new AIProviderError("invalid_output", "Model returned invalid JSON", meta);
}

/**
 * iterator.next() with a deadline. A stalled stream would otherwise hang the
 * request (and the student's chat) forever once the first chunk has arrived.
 */
function nextWithin(iterator, ms, meta = {}) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new AIProviderError("unavailable", `Stream stalled for ${ms}ms`, meta)),
      ms,
    );
  });
  return Promise.race([iterator.next(), timeout]).finally(() => clearTimeout(timer));
}

const STREAM_IDLE_TIMEOUT_MS = 20000;

module.exports = { AIProviderError, AIUnavailableError, parseJSONOutput, nextWithin, STREAM_IDLE_TIMEOUT_MS };
