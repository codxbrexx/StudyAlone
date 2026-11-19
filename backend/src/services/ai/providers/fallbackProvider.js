const BaseAIProvider = require("./baseAIProvider");
const { AIProviderError, AIUnavailableError } = require("./errors");

/**
 * Tries providers in order. Any AIProviderError (overloaded, truncated,
 * blocked, bad JSON, misconfigured) moves on to the next provider, because a
 * different vendor can succeed where the first could not. Anything else is a
 * bug in our code and is rethrown immediately.
 */
class FallbackProvider extends BaseAIProvider {
  /** @param {BaseAIProvider[]} providers ordered, first is preferred */
  constructor(providers) {
    super(providers.map((p) => p.name).join("→") || "none");
    this.providers = providers;
  }

  supportsEmbeddings() {
    return this.providers.some((p) => p.supportsEmbeddings());
  }

  // Re-checked per call: a provider disables itself after an auth failure.
  usable(providers) {
    return providers.filter((p) => typeof p.isConfigured !== "function" || p.isConfigured());
  }

  async run(operation, allCandidates, call) {
    const candidates = this.usable(allCandidates);
    if (candidates.length === 0) {
      throw new AIUnavailableError(`No AI provider configured for ${operation}`);
    }
    let lastError;
    for (const provider of candidates) {
      try {
        return await call(provider);
      } catch (err) {
        if (!(err instanceof AIProviderError)) throw err;
        lastError = err;
        console.warn(`[AI] ${provider.name} failed ${operation} (${err.kind}): ${err.message}`);
      }
    }
    throw new AIUnavailableError(`All AI providers failed ${operation}: ${lastError.message}`, {
      provider: lastError.provider,
      model: lastError.model,
      cause: lastError,
    });
  }

  generate(prompt, options) {
    return this.run("generate", this.providers, (p) => p.generate(prompt, options));
  }

  generateJSON(prompt, options) {
    return this.run("generateJSON", this.providers, (p) => p.generateJSON(prompt, options));
  }

  /**
   * Falls back only until a provider yields its first chunk; after that the
   * text is already on the student's screen, so later errors propagate.
   */
  async *generateStream(prompt, options) {
    const candidates = this.usable(this.providers);
    if (candidates.length === 0) throw new AIUnavailableError("No AI provider configured for generateStream");

    let lastError;
    for (const provider of candidates) {
      const iterator = provider.generateStream(prompt, options)[Symbol.asyncIterator]();
      let first;
      try {
        first = await iterator.next();
      } catch (err) {
        if (!(err instanceof AIProviderError)) throw err;
        lastError = err;
        console.warn(`[AI] ${provider.name} failed generateStream (${err.kind}): ${err.message}`);
        continue;
      }
      if (first.done) return;
      yield first.value;
      for (;;) {
        const next = await iterator.next();
        if (next.done) return;
        yield next.value;
      }
    }
    throw new AIUnavailableError(`All AI providers failed generateStream: ${lastError.message}`, { cause: lastError });
  }

  generateEmbeddings(texts) {
    const embedders = this.providers.filter((p) => p.supportsEmbeddings());
    return this.run("generateEmbeddings", embedders, (p) => p.generateEmbeddings(texts));
  }

  getCircuitStatus() {
    return Object.fromEntries(
      this.providers.map((p) => [p.name, typeof p.getCircuitStatus === "function" ? p.getCircuitStatus() : null]),
    );
  }
}

module.exports = FallbackProvider;
