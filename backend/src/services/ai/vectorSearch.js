const { generateEmbedding: llmGenerateEmbedding, generateEmbeddings: llmGenerateEmbeddings } = require("../llmService");

/**
 * Embedding helpers. These never fabricate vectors: a failed call throws, so
 * callers can refuse the upload (or fall back to keyword search) instead of
 * silently storing vectors that make retrieval random.
 *
 * The vector search query itself lives in the controller, which owns all
 * database access.
 */

/** @returns {Promise<number[]>} */
function generateEmbedding(text) {
  return llmGenerateEmbedding(text);
}

/** @returns {Promise<number[][]>} */
function generateEmbeddings(texts) {
  return llmGenerateEmbeddings(texts);
}

module.exports = { generateEmbedding, generateEmbeddings };
