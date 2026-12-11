/**
 * LLM facade used by every AI feature.
 *
 * Provider selection, model fallback, timeouts, circuit breaking and error
 * classification live in ./ai/providers. Callers get plain values back or an
 * AIProviderError, and keep their own feature-specific fallback on failure.
 */
const { aiProviderFactory } = require("./ai/providers/aiProviderFactory");

/**
 * @param {string} prompt
 * @param {object} [options]
 * @param {string} [options.systemInstruction]
 * @param {number} [options.maxOutputTokens]
 * @param {number} [options.temperature]  ignored by providers that reject sampling params
 * @param {string} [options.label]        tag for usage logs
 * @returns {Promise<string>}
 */
function generate(prompt, options = {}) {
  return aiProviderFactory.getProvider().generate(prompt, options);
}

/** Same options as generate(); resolves to parsed JSON. */
function generateJSON(prompt, options = {}) {
  return aiProviderFactory.getProvider().generateJSON(prompt, options);
}

/**
 * Same options as generate(); yields text chunks as they arrive.
 * @returns {AsyncGenerator<string>}
 */
function generateStream(prompt, options = {}) {
  return aiProviderFactory.getProvider().generateStream(prompt, options);
}

/** @returns {Promise<number[][]>} one 768-dim vector per text */
function generateEmbeddings(texts) {
  return aiProviderFactory.getProvider().generateEmbeddings(texts);
}

/** @returns {Promise<number[]>} */
function generateEmbedding(text) {
  return aiProviderFactory.getProvider().generateEmbedding(text);
}

function getCircuitStatus() {
  const provider = aiProviderFactory.getProvider();
  return typeof provider.getCircuitStatus === "function" ? provider.getCircuitStatus() : {};
}

module.exports = {
  generate,
  generateJSON,
  generateStream,
  generateEmbedding,
  generateEmbeddings,
  getCircuitStatus,
  aiProviderFactory,
};
