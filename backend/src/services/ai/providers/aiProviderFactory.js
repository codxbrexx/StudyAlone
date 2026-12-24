const GeminiProvider = require("./geminiProvider");
const AnthropicProvider = require("./anthropicProvider");
const MockAIProvider = require("./mockAIProvider");
const FallbackProvider = require("./fallbackProvider");

/**
 * Resolves the provider feature code talks to.
 *
 * Default: an ordered FallbackProvider over every configured real provider
 * (Gemini first, then Claude; AI_PROVIDER moves one to the front). The mock is
 * only used under NODE_ENV=test with no real keys, or when explicitly chosen
 * (AI_PROVIDER=mock / setActiveProvider("mock")) — production never serves
 * mock text. With nothing configured, calls throw AIUnavailableError and each
 * feature serves its own honest fallback.
 */
class AIProviderFactory {
  constructor() {
    this.providers = new Map();
    this.activeProviderName = null; // null = use the fallback chain
    this.chain = null;
    this.registerDefaultProviders();

    const preferred = (process.env.AI_PROVIDER || "").toLowerCase();
    if (preferred === "mock") this.activeProviderName = "mock";
  }

  registerDefaultProviders() {
    this.register("gemini", new GeminiProvider());
    this.register("anthropic", new AnthropicProvider());
    this.register("mock", new MockAIProvider());
  }

  /**
   * @param {string} name
   * @param {import('./baseAIProvider')} providerInstance
   */
  register(name, providerInstance) {
    this.providers.set(name.toLowerCase(), providerInstance);
    this.chain = null;
  }

  /** Pin a single provider (no fallback). */
  setActiveProvider(name) {
    if (!this.providers.has(name.toLowerCase())) {
      throw new Error(
        `[AIProviderFactory] Unknown provider "${name}". Registered: ${Array.from(this.providers.keys()).join(", ")}`,
      );
    }
    this.activeProviderName = name.toLowerCase();
  }

  buildChain() {
    const preferred = (process.env.AI_PROVIDER || "").toLowerCase();
    const real = [...this.providers.entries()]
      .filter(([name, p]) => name !== "mock" && (typeof p.isConfigured !== "function" || p.isConfigured()))
      .sort(([a], [b]) => (a === preferred ? -1 : b === preferred ? 1 : 0))
      .map(([, p]) => p);

    if (real.length === 0 && process.env.NODE_ENV === "test") {
      return new FallbackProvider([this.providers.get("mock")]);
    }
    const chain = new FallbackProvider(real);
    console.log(`[AI] provider chain: ${chain.name}`);
    return chain;
  }

  /** @returns {import('./baseAIProvider')} */
  getProvider() {
    if (this.activeProviderName) return this.providers.get(this.activeProviderName);
    if (!this.chain) this.chain = this.buildChain();
    return this.chain;
  }
}

const aiProviderFactory = new AIProviderFactory();

module.exports = {
  AIProviderFactory,
  aiProviderFactory,
};
