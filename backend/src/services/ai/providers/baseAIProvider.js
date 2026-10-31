/**
 * Base AI Provider Contract (Strategy Pattern / Interface)
 *
 * Implements:
 * - Dependency Inversion Principle (DIP): LLM services depend on this abstract provider contract.
 * - Open/Closed Principle (OCP): Pluggable AI engines (Gemini, Claude, OpenAI, Local Ollama, Mock).
 * - Liskov Substitution Principle (LSP): Any provider subclass can be substituted without changing caller code.
 */
class BaseAIProvider {
  /**
   * @param {string} name - Provider identifier
   */
  constructor(name = "base") {
    this.name = name;
  }

  /**
   * Generate text or structured JSON from a prompt
   * @param {Object} options
   * @param {string} options.prompt - User prompt
   * @param {string} [options.systemInstruction] - System prompt instructions
   * @param {boolean} [options.jsonMode] - Require strict JSON output
   * @param {string} [options.model] - Target model name
   * @returns {Promise<{ text: string, usage?: Object }>}
   */
  async generateContent(_options) {
    throw new Error(`[${this.name}] generateContent() must be implemented by subclass`);
  }

  /**
   * Generate vector embeddings for text
   * @param {Object} options
   * @param {string} options.text - Input text to embed
   * @param {string} [options.model] - Embedding model name
   * @returns {Promise<{ values: number[] }>}
   */
  async generateEmbedding(_options) {
    throw new Error(`[${this.name}] generateEmbedding() must be implemented by subclass`);
  }
}

module.exports = BaseAIProvider;
