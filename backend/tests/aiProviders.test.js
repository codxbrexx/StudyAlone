const Anthropic = require("@anthropic-ai/sdk");
const GeminiProvider = require("../src/services/ai/providers/geminiProvider");
const AnthropicProvider = require("../src/services/ai/providers/anthropicProvider");
const FallbackProvider = require("../src/services/ai/providers/fallbackProvider");
const BaseAIProvider = require("../src/services/ai/providers/baseAIProvider");
const { AIProviderFactory } = require("../src/services/ai/providers/aiProviderFactory");
const { AIProviderError, AIUnavailableError, parseJSONOutput, nextWithin } = require("../src/services/ai/providers/errors");

// Circuit breakers live in a global registry keyed by model name, so every
// test uses fresh model names to keep breaker state from leaking between tests.
let seq = 0;
const uniq = (name) => `${name}-${++seq}`;

const httpError = (status, message = `HTTP ${status}`) => Object.assign(new Error(message), { status });
const geminiOk = (text, finishReason = "STOP") => ({ text, candidates: [{ finishReason }], usageMetadata: {} });

function fakeGemini(handler) {
  const calls = [];
  return {
    calls,
    models: {
      generateContent: async (req) => {
        calls.push(req);
        return handler(req, calls.length);
      },
      embedContent: async (req) => {
        calls.push(req);
        return handler(req, calls.length);
      },
    },
  };
}

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());

describe("GeminiProvider", () => {
  it("skips a retired (404) model and remembers it", async () => {
    const [retired, live] = [uniq("retired"), uniq("live")];
    const client = fakeGemini((req) => (req.model === retired ? Promise.reject(httpError(404)) : geminiOk("hi")));
    const provider = new GeminiProvider({ client, models: [retired, live] });

    expect(await provider.generate("x")).toBe("hi");
    expect(await provider.generate("y")).toBe("hi");
    expect(client.calls.map((c) => c.model)).toEqual([retired, live, live]);
  });

  it("falls through an overloaded (503) model to the next one", async () => {
    const [busy, spare] = [uniq("busy"), uniq("spare")];
    const client = fakeGemini((req) => (req.model === busy ? Promise.reject(httpError(503)) : geminiOk("ok")));
    const provider = new GeminiProvider({ client, models: [busy, spare] });

    expect(await provider.generate("x")).toBe("ok");
  });

  it("reports truncated output instead of returning half an answer, without trying other models", async () => {
    const [a, b] = [uniq("a"), uniq("b")];
    const client = fakeGemini(() => geminiOk('{"weeks": [', "MAX_TOKENS"));
    const provider = new GeminiProvider({ client, models: [a, b] });

    await expect(provider.generateJSON("plan")).rejects.toMatchObject({ kind: "truncated" });
    expect(client.calls).toHaveLength(1);
  });

  it("treats a 400 as a config error and does not retry other models", async () => {
    const [a, b] = [uniq("a"), uniq("b")];
    const client = fakeGemini(() => Promise.reject(httpError(400, "bad request")));
    const provider = new GeminiProvider({ client, models: [a, b] });

    await expect(provider.generate("x")).rejects.toMatchObject({ kind: "config" });
    expect(client.calls).toHaveLength(1);
  });

  it("uses a generous output floor so short limits never starve the answer", async () => {
    const client = fakeGemini(() => geminiOk("ok"));
    const provider = new GeminiProvider({ client, models: [uniq("m")] });

    await provider.generate("x", { maxOutputTokens: 400, systemInstruction: "be brief" });
    expect(client.calls[0].config.maxOutputTokens).toBeGreaterThanOrEqual(4096);
    expect(client.calls[0].config.systemInstruction).toBe("be brief");
  });

  it("embeds in one batched call at 768 dims and returns unit vectors", async () => {
    const client = fakeGemini((req) => ({
      embeddings: req.contents.map(() => ({ values: new Array(768).fill(2) })),
    }));
    const provider = new GeminiProvider({ client, models: [uniq("m")] });

    const vectors = await provider.generateEmbeddings(["a", "b", "c"]);
    expect(client.calls).toHaveLength(1);
    expect(client.calls[0].config.outputDimensionality).toBe(768);
    expect(vectors).toHaveLength(3);
    const norm = Math.sqrt(vectors[0].reduce((s, v) => s + v * v, 0));
    expect(norm).toBeCloseTo(1, 6);
  });

  it("rejects embeddings with the wrong dimensions rather than storing them", async () => {
    const client = fakeGemini(() => ({ embeddings: [{ values: new Array(3072).fill(1) }] }));
    const provider = new GeminiProvider({ client, models: [uniq("m")] });

    await expect(provider.generateEmbedding("a")).rejects.toMatchObject({ kind: "invalid_output" });
  });
});

describe("AnthropicProvider", () => {
  function fakeClaude(response) {
    const calls = [];
    return {
      calls,
      beta: {
        messages: {
          create: async (params) => {
            calls.push(params);
            if (response instanceof Error) throw response;
            return response;
          },
        },
      },
    };
  }

  const reply = (text, stop_reason = "end_turn") => ({
    model: "claude-test",
    stop_reason,
    content: [{ type: "text", text }],
    usage: { input_tokens: 1, output_tokens: 1 },
  });

  it("sends a current-API request (effort, refusal fallback, no sampling params) and parses JSON", async () => {
    const client = fakeClaude(reply('```json\n{"ok": true}\n```'));
    const provider = new AnthropicProvider({ client, model: uniq("claude"), effort: "low" });

    const result = await provider.generateJSON("plan", { systemInstruction: "You plan.", temperature: 0.3, maxOutputTokens: 500 });

    expect(result).toEqual({ ok: true });
    const params = client.calls[0];
    expect(params.output_config).toEqual({ effort: "low" });
    expect(params.fallbacks).toBe("default");
    expect(params.betas).toContain("server-side-fallback-2026-07-01");
    expect(params).not.toHaveProperty("temperature");
    expect(params).not.toHaveProperty("thinking");
    expect(params.max_tokens).toBeGreaterThanOrEqual(16000);
    expect(params.system).toMatch(/You plan\./);
    expect(params.system).toMatch(/valid JSON/);
  });

  it("maps refusal and max_tokens stop reasons to typed errors", async () => {
    const refused = new AnthropicProvider({ client: fakeClaude(reply("", "refusal")), model: uniq("claude") });
    await expect(refused.generate("x")).rejects.toMatchObject({ kind: "blocked" });

    const cut = new AnthropicProvider({ client: fakeClaude(reply("partial", "max_tokens")), model: uniq("claude") });
    await expect(cut.generate("x")).rejects.toMatchObject({ kind: "truncated" });
  });

  it("classifies an overloaded (529) API error as unavailable", async () => {
    const overloaded = Object.assign(Object.create(Anthropic.APIError.prototype), { status: 529, message: "overloaded" });
    const provider = new AnthropicProvider({ client: fakeClaude(overloaded), model: uniq("claude") });

    await expect(provider.generate("x")).rejects.toMatchObject({ kind: "unavailable", status: 529 });
  });

  it("disables itself after an authentication failure so the chain stops calling a dead key", async () => {
    const unauthorized = Object.assign(Object.create(Anthropic.AuthenticationError.prototype), {
      status: 401,
      message: "invalid x-api-key",
    });
    const client = fakeClaude(unauthorized);
    const claude = new AnthropicProvider({ client, model: uniq("claude") });
    const backup = new (class extends BaseAIProvider {
      async generate() {
        return "backup";
      }
    })("backup");
    const chain = new FallbackProvider([claude, backup]);

    expect(await chain.generate("x")).toBe("backup");
    expect(await chain.generate("y")).toBe("backup");
    expect(client.calls).toHaveLength(1);
    expect(claude.isConfigured()).toBe(false);
  });

  it("does not offer embeddings", () => {
    expect(new AnthropicProvider({ client: fakeClaude(reply("x")) }).supportsEmbeddings()).toBe(false);
  });
});

describe("FallbackProvider", () => {
  class Stub extends BaseAIProvider {
    constructor(name, behaviour, embeds = false) {
      super(name);
      this.behaviour = behaviour;
      this.embeds = embeds;
    }
    supportsEmbeddings() {
      return this.embeds;
    }
    async generate() {
      return this.behaviour();
    }
    async generateEmbeddings(texts) {
      return texts.map(() => [this.name]);
    }
  }
  const fail = (kind) => () => {
    throw new AIProviderError(kind, `${kind} failure`);
  };

  it("moves to the next provider on any provider failure", async () => {
    for (const kind of ["unavailable", "truncated", "blocked", "invalid_output", "config"]) {
      const chain = new FallbackProvider([new Stub("a", fail(kind)), new Stub("b", () => "from b")]);
      expect(await chain.generate("x")).toBe("from b");
    }
  });

  it("rethrows programming errors immediately instead of masking them", async () => {
    const bug = new Stub("a", () => {
      throw new TypeError("undefined is not a function");
    });
    const never = new Stub("b", () => "should not run");
    await expect(new FallbackProvider([bug, never]).generate("x")).rejects.toBeInstanceOf(TypeError);
  });

  it("throws AIUnavailableError when every provider fails", async () => {
    const chain = new FallbackProvider([new Stub("a", fail("unavailable")), new Stub("b", fail("blocked"))]);
    await expect(chain.generate("x")).rejects.toBeInstanceOf(AIUnavailableError);
  });

  it("only asks providers that support embeddings", async () => {
    const chain = new FallbackProvider([new Stub("claude", () => "", false), new Stub("gemini", () => "", true)]);
    expect(await chain.generateEmbeddings(["t"])).toEqual([["gemini"]]);

    const noEmbedder = new FallbackProvider([new Stub("claude", () => "", false)]);
    await expect(noEmbedder.generateEmbedding("t")).rejects.toBeInstanceOf(AIUnavailableError);
  });
});

describe("AIProviderFactory selection", () => {
  const saved = {};
  const KEYS = ["NODE_ENV", "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "AI_PROVIDER"];
  beforeEach(() => KEYS.forEach((k) => (saved[k] = process.env[k])));
  afterEach(() =>
    KEYS.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))),
  );

  it("never serves mock text in production when no key is configured", async () => {
    process.env.NODE_ENV = "production";
    delete process.env.GEMINI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.AI_PROVIDER;

    const provider = new AIProviderFactory().getProvider();
    await expect(provider.generate("hello")).rejects.toBeInstanceOf(AIUnavailableError);
  });

  it("orders the chain Gemini → Claude and honours AI_PROVIDER", () => {
    process.env.NODE_ENV = "production";
    process.env.GEMINI_API_KEY = "g";
    process.env.ANTHROPIC_API_KEY = "a";

    delete process.env.AI_PROVIDER;
    expect(new AIProviderFactory().getProvider().name).toBe("gemini→anthropic");

    process.env.AI_PROVIDER = "anthropic";
    expect(new AIProviderFactory().getProvider().name).toBe("anthropic→gemini");
  });

  it("uses the mock only in tests without keys", () => {
    process.env.NODE_ENV = "test";
    delete process.env.GEMINI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.AI_PROVIDER;
    expect(new AIProviderFactory().getProvider().name).toBe("mock");
  });
});

describe("parseJSONOutput", () => {
  it("accepts bare, fenced and prose-wrapped JSON", () => {
    expect(parseJSONOutput('{"a":1}')).toEqual({ a: 1 });
    expect(parseJSONOutput('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseJSONOutput('Here you go: {"a":1} — enjoy')).toEqual({ a: 1 });
  });

  it("rejects non-JSON with a typed error", () => {
    expect(() => parseJSONOutput("not json")).toThrow(expect.objectContaining({ kind: "invalid_output" }));
  });
});

describe("Streaming", () => {
  const collect = async (gen) => {
    const out = [];
    for await (const chunk of gen) out.push(chunk);
    return out;
  };

  class StreamStub extends BaseAIProvider {
    constructor(name, chunks, failAt = -1) {
      super(name);
      this.chunks = chunks;
      this.failAt = failAt;
    }
    async *generateStream() {
      for (let i = 0; i < this.chunks.length; i++) {
        if (i === this.failAt) throw new AIProviderError("unavailable", `${this.name} died at ${i}`);
        yield this.chunks[i];
      }
    }
  }

  it("treats a stream that stops sending chunks as a stall, not an endless wait", async () => {
    const stuck = { next: () => new Promise(() => {}) };
    await expect(nextWithin(stuck, 30)).rejects.toMatchObject({ kind: "unavailable" });

    const healthy = { next: async () => ({ value: "x", done: false }) };
    await expect(nextWithin(healthy, 30)).resolves.toEqual({ value: "x", done: false });
  });

  it("falls back to the next provider when the first fails before any text", async () => {
    const chain = new FallbackProvider([new StreamStub("a", ["x"], 0), new StreamStub("b", ["Hel", "lo"])]);
    expect(await collect(chain.generateStream("p"))).toEqual(["Hel", "lo"]);
  });

  it("does not restart on another provider once text has been streamed", async () => {
    const backup = new StreamStub("b", ["never"]);
    const chain = new FallbackProvider([new StreamStub("a", ["Hel", "lo"], 1), backup]);
    const seen = [];
    await expect(
      (async () => {
        for await (const c of chain.generateStream("p")) seen.push(c);
      })(),
    ).rejects.toMatchObject({ kind: "unavailable" });
    expect(seen).toEqual(["Hel"]);
  });

  it("Gemini streams chunks and falls through an overloaded model before the first chunk", async () => {
    const [busy, live] = [uniq("busy"), uniq("live")];
    const client = {
      models: {
        generateContentStream: async (req) => {
          if (req.model === busy) throw httpError(503);
          return (async function* () {
            yield { text: "Hel" };
            yield { text: "lo", candidates: [{ finishReason: "STOP" }], usageMetadata: {} };
          })();
        },
      },
    };
    const provider = new GeminiProvider({ client, models: [busy, live] });
    expect(await collect(provider.generateStream("p"))).toEqual(["Hel", "lo"]);
  });

  it("Claude streams only text deltas (thinking is not shown)", async () => {
    const events = [
      { type: "message_start" },
      { type: "content_block_delta", delta: { type: "thinking_delta", thinking: "hmm" } },
      { type: "content_block_delta", delta: { type: "text_delta", text: "Hel" } },
      { type: "content_block_delta", delta: { type: "text_delta", text: "lo" } },
      { type: "message_stop" },
    ];
    const calls = [];
    const client = {
      beta: {
        messages: {
          stream: (params) => {
            calls.push(params);
            return {
              async *[Symbol.asyncIterator]() {
                yield* events;
              },
              finalMessage: async () => ({ model: "claude-test", stop_reason: "end_turn", usage: {} }),
            };
          },
        },
      },
    };
    const provider = new AnthropicProvider({ client, model: uniq("claude") });
    expect(await collect(provider.generateStream("p", { systemInstruction: "coach" }))).toEqual(["Hel", "lo"]);
    expect(calls[0].fallbacks).toBe("default");
    expect(calls[0].system).toBe("coach");
  });
});
