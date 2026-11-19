/**
 * Creates (or verifies) the Atlas Vector Search index RAG queries depend on.
 * Without it, $vectorSearch fails and RAG silently falls back to keyword search.
 *
 * Usage:
 *   node src/scripts/ensureVectorIndex.js            # check only
 *   node src/scripts/ensureVectorIndex.js --apply    # create if missing
 *
 * Atlas M0 allows up to 3 search indexes; this uses one.
 */
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");

const INDEX_NAME = "vector_index";
const DIMENSIONS = parseInt(process.env.EMBEDDING_DIMENSIONS, 10) || 768;

const definition = {
  fields: [
    { type: "vector", path: "embedding", numDimensions: DIMENSIONS, similarity: "cosine" },
    // Lets the query restrict results to the asking user's chunks.
    { type: "filter", path: "user" },
  ],
};

async function main() {
  const apply = process.argv.includes("--apply");
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  const collection = mongoose.connection.db.collection("documentchunks");

  const existing = (await collection.listSearchIndexes().toArray()).find((i) => i.name === INDEX_NAME);
  if (existing) {
    const vectorField = existing.latestDefinition?.fields?.find((f) => f.type === "vector");
    const hasUserFilter = existing.latestDefinition?.fields?.some((f) => f.type === "filter" && f.path === "user");
    console.log(`Found "${INDEX_NAME}": status=${existing.status}, dims=${vectorField?.numDimensions}, userFilter=${hasUserFilter}`);
    if (vectorField?.numDimensions !== DIMENSIONS || !hasUserFilter) {
      console.error(
        `Index definition does not match (expected ${DIMENSIONS} dims + user filter). ` +
          `Drop it in Atlas (Search tab) and re-run with --apply.`,
      );
      process.exitCode = 1;
    }
    return;
  }

  if (!apply) {
    console.log(`"${INDEX_NAME}" is missing. Re-run with --apply to create it.`);
    process.exitCode = 1;
    return;
  }

  await collection.createSearchIndex({ name: INDEX_NAME, type: "vectorSearch", definition });
  console.log(`Created "${INDEX_NAME}" (${DIMENSIONS} dims, cosine, user filter). Atlas builds it in about a minute.`);
}

main()
  .catch((err) => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
