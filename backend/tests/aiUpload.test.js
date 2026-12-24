const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");

// The bundled pdf.js build (2018) misbehaves inside Jest's module sandbox but
// parses correctly under plain Node. Replace only the PDF→text step: the body
// is treated as the extracted text, and the real chunker still runs.
jest.mock("../src/services/ai/documentProcessor", () => {
  const actual = jest.requireActual("../src/services/ai/documentProcessor");
  return {
    ...actual,
    processDocument: async (buffer) => {
      const text = buffer.toString("utf8");
      if (text.startsWith("CORRUPT")) throw new Error("bad XRef entry");
      return { text, chunks: actual.chunkText(text), pageCount: 1 };
    },
  };
});

const app = require("../src/app");
const User = require("../src/models/User");
const Document = require("../src/models/Document");
const DocumentChunk = require("../src/models/DocumentChunk");
const { chunkText } = require("../src/services/ai/documentProcessor");
const { aiProviderFactory } = require("../src/services/llmService");
const BaseAIProvider = require("../src/services/ai/providers/baseAIProvider");
const { AIProviderError } = require("../src/services/ai/providers/errors");

let mongoServer;
let token;

const LINES = Array.from(
  { length: 40 },
  (_, i) => `Thermodynamics line ${i}: entropy of an isolated system never decreases over time.`,
);
const TEXT = LINES.join("\n");

const upload = (body, filename = "notes.pdf", contentType = "application/pdf") =>
  request(app)
    .post("/api/ai/documents")
    .set("Authorization", `Bearer ${token}`)
    .attach("file", Buffer.from(body), { filename, contentType });

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-longkey-for-jwt-1234";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  const user = await User.create({ name: "Uploader", email: "up@example.com", password: "password123" });
  token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
});

afterEach(async () => {
  await Promise.all([User.deleteMany({}), Document.deleteMany({}), DocumentChunk.deleteMany({})]);
  aiProviderFactory.activeProviderName = null;
});

describe("chunkText", () => {
  it("covers the whole text without duplicating the tail", () => {
    const chunks = chunkText(TEXT);
    expect(chunks).toHaveLength(4);
    expect(chunks[chunks.length - 1].endsWith(LINES[LINES.length - 1])).toBe(true);
    chunks.forEach((c) => expect(TEXT.includes(c)).toBe(true));
  });
});

describe("POST /api/ai/documents", () => {
  it("indexes a document with one 768-dim embedding per chunk", async () => {
    const res = await upload(TEXT);

    expect(res.status).toBe(201);
    expect(res.body.chunksProcessed).toBe(4);
    const chunks = await DocumentChunk.find({ document: res.body.documentId }).lean();
    expect(chunks).toHaveLength(4);
    chunks.forEach((c) => expect(c.embedding).toHaveLength(768));
  });

  it("rejects non-PDF uploads with 400", async () => {
    const res = await upload("hello", "notes.txt", "text/plain");
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Only PDF/);
  });

  it("rejects an unreadable PDF with 400", async () => {
    const res = await upload("CORRUPT");
    expect(res.status).toBe(400);
    expect(await Document.countDocuments()).toBe(0);
  });

  it("rejects a PDF with no extractable text with 422 and stores nothing", async () => {
    const res = await upload(" ");
    expect(res.status).toBe(422);
    expect(await Document.countDocuments()).toBe(0);
  });

  it("returns 503 and stores nothing when embeddings are unavailable (no fake vectors)", async () => {
    class DownProvider extends BaseAIProvider {
      supportsEmbeddings() {
        return true;
      }
      async generateEmbeddings() {
        throw new AIProviderError("unavailable", "embedding service down");
      }
    }
    aiProviderFactory.register("down", new DownProvider("down"));
    aiProviderFactory.setActiveProvider("down");

    const res = await upload(TEXT);

    expect(res.status).toBe(503);
    expect(res.body.message).toMatch(/temporarily unavailable/);
    expect(await Document.countDocuments()).toBe(0);
    expect(await DocumentChunk.countDocuments()).toBe(0);
  });
});
