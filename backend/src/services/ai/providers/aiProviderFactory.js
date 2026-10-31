const GeminiProvider = require("./geminiProvider");
const MockAIProvider = require("./mockAIProvider");

/**
 * AI Provider Factory (Factory & Service Locator Pattern)
 *
 * Implements:
 * - Dependency Inversion Principle (DIP): Resolves AI provider instances behind BaseAIProvider.
 * - Open/Closed Principle (OCP): New AI providers (Anthropic, OpenAI, Local LLM) can be registered
 *   at runtime without modifying consumer services.
 */
class AIProviderFactory {
  constructor() {
    this.providers = new Map();
    this.activeProviderName = process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "mock");
    this.registerDefaultProviders();
  }

  registerDefaultProviders() {
    this.register("gemini", new GeminiProvider());
    this.register("mock", new MockAIProvider());
  }

  /**
   * Register a provider instance
   * @param {string} name
   * @param {import('./baseAIProvider')} providerInstance
   */
  register(name, providerInstance) {
    this.providers.set(name.toLowerCase(), providerInstance);
  }

  /**
   * Set active provider by name
   * @param {string} name
   */
  setActiveProvider(name) {
    if (!this.providers.has(name.toLowerCase())) {
      throw new Error(`[AIProviderFactory] Unknown provider "${name}". Registered: ${Array.from(this.providers.keys()).join(", ")}`);
    }
    this.activeProviderName = name.toLowerCase();
  }

  /**
   * Get the active provider instance
   * @returns {import('./baseAIProvider')}
   */
  getProvider() {
    const provider = this.providers.get(this.activeProviderName);
    if (!provider) {
      return this.providers.get("mock") || new MockAIProvider();
    }
    return provider;
  }
}

const aiProviderFactory = new AIProviderFactory();

module.exports = {
  AIProviderFactory,
  aiProviderFactory,
};
