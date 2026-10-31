const BaseAIProvider = require("./baseAIProvider");

/**
 * Mock AI Provider (for offline development, CI pipelines, and unit tests)
 */
class MockAIProvider extends BaseAIProvider {
  constructor() {
    super("mock");
  }

  async generate(prompt, _options = {}) {
    return `[Mock AI Response for: ${prompt.slice(0, 50)}...]`;
  }

  async generateJSON(prompt, _options = {}) {
    return {
      status: "mock_success",
      promptExcerpt: prompt.slice(0, 40),
      recommendations: ["Focus on high-priority topics", "Take 5-minute restorative breaks"],
    };
  }

  async generateEmbedding(_text, _model) {
    // Return a dummy 768-dimensional normalized unit vector
    const vector = new Array(768).fill(0.01);
    return vector;
  }

  getCircuitStatus() {
    return { state: "CLOSED", failures: 0, successes: 1 };
  }
}

module.exports = MockAIProvider;
