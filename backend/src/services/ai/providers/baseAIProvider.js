/**
 * Contract every AI provider implements. Feature code never talks to a
 * provider directly; it goes through llmService → aiProviderFactory, which
 * returns either a single provider or an ordered FallbackProvider chain.
 *
 * Failures must be thrown as AIProviderError (see ./errors.js) so the chain
 * can tell "try the next provider" apart from programming errors.
 */
class BaseAIProvider {
  /** @param {string} name provider identifier */
  constructor(name = "base") {
    this.name = name;
  }

  /** @returns {boolean} true when credentials are present */
  isConfigured() {
    return true;
  }

  /** @returns {boolean} true when generateEmbedding(s) is supported */
  supportsEmbeddings() {
    return false;
  }

  /**
   * @param {string} _prompt
   * @param {object} [_options] systemInstruction, maxOutputTokens, temperature, label
   * @returns {Promise<string>}
   */
  async generate(_prompt, _options) {
    throw new Error(`[${this.name}] generate() must be implemented by subclass`);
  }

  /**
   * Stream text chunks. Providers without native streaming yield the whole
   * answer as one chunk, so callers can always iterate.
   * @returns {AsyncGenerator<string>}
   */
  async *generateStream(prompt, options) {
    yield await this.generate(prompt, options);
  }

  /** @returns {Promise<object>} parsed JSON */
  async generateJSON(_prompt, _options) {
    throw new Error(`[${this.name}] generateJSON() must be implemented by subclass`);
  }

  /** @returns {Promise<number[][]>} one vector per input text */
  async generateEmbeddings(_texts) {
    throw new Error(`[${this.name}] generateEmbeddings() must be implemented by subclass`);
  }

  /** @returns {Promise<number[]>} */
  async generateEmbedding(text) {
    const [vector] = await this.generateEmbeddings([text]);
    return vector;
  }
}

module.exports = BaseAIProvider;
