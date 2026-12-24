const BaseAIProvider = require("./baseAIProvider");

const DIMENSIONS = 768;

/**
 * Deterministic provider for tests and offline development. Never selected in
 * production unless AI_PROVIDER=mock is set explicitly.
 */
class MockAIProvider extends BaseAIProvider {
  constructor() {
    super("mock");
  }

  supportsEmbeddings() {
    return true;
  }

  async generate(prompt, _options = {}) {
    return `[Mock AI Response for: ${prompt.slice(0, 50)}...]`;
  }

  async *generateStream(prompt, options = {}) {
    const text = await this.generate(prompt, options);
    for (const word of text.split(/(?<= )/)) yield word;
  }

  async generateJSON(prompt, _options = {}) {
    return {
      status: "mock_success",
      promptExcerpt: prompt.slice(0, 40),
      recommendations: ["Focus on high-priority topics", "Take 5-minute restorative breaks"],
    };
  }

  async generateEmbeddings(texts) {
    // Constant unit vector: deterministic and the right shape for storage.
    const v = 1 / Math.sqrt(DIMENSIONS);
    return texts.map(() => new Array(DIMENSIONS).fill(v));
  }

  getCircuitStatus() {
    return { mock: { state: "CLOSED" } };
  }
}

module.exports = MockAIProvider;
