/**
 * Re-embeds document chunks whose vectors are unusable.
 *
 * Before the 2026-11 AI fix, uploads could store:
 *   - 3072-dim vectors (Gemini's default size; the index expects 768), or
 *   - random vectors (fabricated when the embedding call failed).
 * Wrong-size and missing vectors are detected automatically. Random 768-dim
 * vectors look like real ones, so use --all to re-embed everything uploaded
 * before the fix.
 *
 * Usage:
 *   node src/scripts/reembedDocuments.js                 # dry run: count affected chunks
 *   node src/scripts/reembedDocuments.js --apply         # fix wrong-size / missing vectors
 *   node src/scripts/reembedDocuments.js --apply --all   # re-embed every chunk
 */
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const DocumentChunk = require("../models/DocumentChunk");
const { generateEmbeddings } = require("../services/llmService");

const DIMENSIONS = parseInt(process.env.EMBEDDING_DIMENSIONS, 10) || 768;
const BATCH = 100;

async function main() {
  const apply = process.argv.includes("--apply");
  const all = process.argv.includes("--all");
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });

  const filter = all
    ? {}
    : { $or: [{ embedding: { $exists: false } }, { [`embedding.${DIMENSIONS - 1}`]: { $exists: false } }, { [`embedding.${DIMENSIONS}`]: { $exists: true } }] };

  const total = await DocumentChunk.countDocuments(filter);
  console.log(`${total} chunk(s) ${all ? "in total" : `without a valid ${DIMENSIONS}-dim vector`}.`);
  if (!apply || total === 0) {
    if (!apply && total > 0) console.log("Dry run. Re-run with --apply to re-embed them.");
    return;
  }

  let done = 0;
  let lastId = null;
  for (;;) {
    const page = await DocumentChunk.find(lastId ? { ...filter, _id: { $gt: lastId } } : filter)
      .sort({ _id: 1 })
      .limit(BATCH)
      .select("content")
      .lean();
    if (page.length === 0) break;

    const vectors = await generateEmbeddings(page.map((c) => c.content));
    await DocumentChunk.bulkWrite(
      page.map((c, i) => ({ updateOne: { filter: { _id: c._id }, update: { $set: { embedding: vectors[i] } } } })),
    );
    done += page.length;
    lastId = page[page.length - 1]._id;
    console.log(`Re-embedded ${done}/${total}`);
  }
  console.log("Done.");
}

main()
  .catch((err) => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
