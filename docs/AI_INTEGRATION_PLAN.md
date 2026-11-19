# AI Integration: Audit, Plan and Implementation

| | |
|---|---|
| **Status** | Phases 1 and 2 implemented. Phase 3 proposed. |
| **Date** | 2026-11-19 |
| **Scope** | Backend AI layer: `backend/src/services/llmService.js`, `services/ai/**`, `controllers/aiController.js`, `routes/aiRoutes.js` |
| **Frontend** | No changes needed. Every AI endpoint is already wired up (`frontend/src/services/aiApi.ts`, `FloatingChat.tsx`, `NotesPage.tsx`). |

---

## 1. Summary

The AI features *look* implemented, with routes, services, prompts and UI all present, but **in production every AI call fails and users only ever see hard-coded fallback text.** The causes are configuration and resilience bugs, not missing features:

| # | Finding | Evidence | Impact |
|---|---|---|---|
| F1 | The configured model is retired | `.env` → `DEFAULT_LLM_MODEL=gemini-1.5-flash`. A live call returns **404 "not found for API version v1beta"**. | **Every** generate call fails. Chat, insights, study plan, RAG answers, synthesis and the weekly digest all show canned fallback text. |
| F2 | The circuit-breaker timeout is too short for LLM calls | `getBreaker("gemini", { timeoutMs: 5000 })`. A real 4-week plan on `gemini-3.5-flash-lite` took **5.26 s**. | Study plans and syntheses always time out. Each timeout counts as a failure, so the breaker opens and takes down *all* AI features for 30 s. |
| F3 | No model fallback | A live call to `gemini-3.8-flash` and `gemini-3.5-flash` returned **503 "high demand"**, while `gemini-3.5-flash-lite` worked. | Overload on one model is a full outage. |
| F4 | Output budget too small | `studyPlanner.js` uses `maxOutputTokens: 2000`, but a 4-week plan needed **2,515 tokens**. Truncation isn't detected (`finishReason` is ignored). | The JSON is cut off, `JSON.parse` fails, and the template plan is served. |
| F5 | Embedding dimensions are inconsistent | `gemini-embedding-001` returns **3072** dims by default. The mock/fallback vectors and the model comment assume **768**. | Stored chunks have mixed dimensions, and the Atlas vector index (768) can't match them. |
| F6 | Random vectors are stored as embeddings | `vectorSearch.js` returns `Math.random()` vectors when the key is missing **or the call fails**. | Uploaded documents are silently stored with garbage embeddings, so RAG retrieval is random forever for those chunks. |
| F7 | Mock text in production | `aiProviderFactory` silently picks `mock` when `GEMINI_API_KEY` is missing in any environment. | Users would see `"[Mock AI Response for: …]"`. |
| F8 | The Claude key is configured, but no Claude provider exists | `.env` has `ANTHROPIC_API_KEY`. The factory registers only `gemini` and `mock`. | No cross-provider fallback during Gemini outages (F3). |
| F9 | Dead, duplicated code | `llmService.js` keeps a second Gemini client, breaker, retry and logger that nothing calls. | Confusing. Two breakers named `"gemini"` with different intent. |
| F10 | Unvalidated AI inputs | `/ai/chat`, `/ai/rag/query` and `/ai/rag/synthesize` accept any body size and shape. `history[].role` is free text and goes straight into the prompt. | Cost abuse (huge prompts) and easy prompt-role spoofing. |
| F11 | Upload hardening | No PDF type check. Scanned PDFs (no text) create empty documents. No chunk cap. A failure halfway through leaves a partial document. | Wasted quota, broken documents. |
| F12 | User-facing text mentions env vars | Fallbacks say *"Connect your GEMINI_API_KEY…"* | Confusing for students. Leaks internals. |
| F13 | The chunker duplicates every document's tail | `chunkText()` steps back by the overlap after the final chunk, then advances 1 char at a time. A 3.2k-char text gave **54 chunks instead of 4**. | About 50 extra embedding calls per upload, and RAG results flooded with near-duplicate fragments. |
| F14 | The RAG keyword fallback crashes on regex characters | Raw user words go into `$regex`. `f(x)` throws. | Questions with formulas return nothing when vector search is unavailable. |
| F15 | Intentional 503 messages are hidden | The error middleware replaces every 5xx message with "Internal Server Error" in production. Multer's file-size error surfaces as a 500. | Users can't tell "try again later" from a crash. |

---

## 2. Target design

```
 controllers / services/ai/*          (unchanged call sites: generate, generateJSON, generateEmbedding)
                │
                ▼
        services/llmService.js        thin facade
                │
                ▼
   aiProviderFactory.getProvider()  ──▶  FallbackProvider (ordered chain)
                                           ├─ GeminiProvider   models: [primary, ...fallbacks]
                                           │     • per-model try on 404/429/503 (retired or overloaded)
                                           │     • finishReason checks (MAX_TOKENS / SAFETY → error)
                                           │     • embeddings pinned to 768 dims, batched
                                           └─ AnthropicProvider (only if ANTHROPIC_API_KEY)
                                                 • text + JSON generation (no embeddings)
                 MockAIProvider: only when NODE_ENV=test or AI_PROVIDER=mock
                 No provider configured → AIUnavailableError → each feature's honest fallback
```

### Error model
`services/ai/providers/errors.js` defines one class, `AIProviderError`, with a `kind` field:

| kind | Meaning | Retried on next model? | Retried on next provider? |
|---|---|---|---|
| `unavailable` | 429, 5xx, timeout, model not found (404) | yes | yes |
| `truncated` | Hit the output limit | no | yes |
| `blocked` | Safety block or refusal | no | yes |
| `invalid_output` | Not valid JSON | no | yes |
| `config` | Missing key, unsupported operation | no | yes |

Feature code keeps its existing `try/catch → fallback` behavior, so nothing user-visible breaks when every provider fails.

### Configuration (all optional; defaults are tested live)

| Env var | Default | Notes |
|---|---|---|
| `GEMINI_API_KEY` | — | Enables Gemini (generation and embeddings) |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Primary. `DEFAULT_LLM_MODEL` is still honored for back-compat. A retired value now falls through to the next model instead of failing. |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite` | Tried in order on 404/429/503 (duplicates of the primary are removed) |
| `GEMINI_EMBEDDING_MODEL` | `gemini-embedding-001` | `DEFAULT_EMBEDDING_MODEL` still honored |
| `EMBEDDING_DIMENSIONS` | `768` | Must match the Atlas `vector_index` |
| `ANTHROPIC_API_KEY` | — | Enables Claude as a fallback provider |
| `ANTHROPIC_MODEL` | `claude-opus-5-5` | Set to `claude-haiku-5-5` (or `claude-sonnet-5-5`) to cut fallback cost |
| `ANTHROPIC_EFFORT` | `low` | Short, latency-sensitive student-facing tasks |
| `AI_PROVIDER` | auto | `gemini`, `anthropic` or `mock`. Picks the *first* provider in the chain. |
| `AI_TIMEOUT_MS` | `25000` | Per model attempt (was 5000 for everything). A live run showed an overloaded model hanging until the deadline, so it's kept short enough to fail over quickly. |

---

## 3. Phases

### Phase 1: Make AI actually work (implemented in this change)
| Task | Fixes | Files |
|---|---|---|
| Model fallback chain, 404/429/503 classification, realistic timeouts, `finishReason` checks, robust JSON parsing | F1–F4 | `providers/geminiProvider.js` |
| Claude provider (official `@anthropic-ai/sdk`, adaptive thinking, `effort`, server-side refusal fallback) | F8 | `providers/anthropicProvider.js` (new) |
| Ordered provider chain. Mock only in tests or when explicitly chosen. | F3, F7 | `providers/aiProviderFactory.js`, `providers/fallbackProvider.js` (new), `providers/errors.js` (new) |
| Remove dead code from the facade | F9 | `llmService.js` |
| Embeddings pinned to 768 dims and batched. No random vectors ever. | F5, F6 | `providers/geminiProvider.js`, `vectorSearch.js` |
| Upload: PDF-only, empty-text 422, chunk cap, rollback on embedding failure. RAG query falls back to keyword search if embedding fails. | F11 | `routes/aiRoutes.js`, `controllers/aiController.js` |
| Study-plan output budget raised to 8192 | F4 | `studyPlanner.js` |
| Zod validation for chat, RAG query and synthesize bodies | F10 | `validation/schemas.js`, `routes/aiRoutes.js` |
| Neutral fallback wording | F12 | `chatAssistant.js`, `ragAssistant.js` |
| Chunker tail fix | F13 | `documentProcessor.js` |
| Escape keyword-fallback input | F14 | `controllers/aiController.js` |
| `expose` flag for deliberate 5xx messages. Multer → 400/413. | F15 | `middleware/errorMiddleware.js` |
| A provider disables itself after an auth failure (401/403/invalid key) | — | both providers, `fallbackProvider.js` |
| Tests for the chain, error classification, embeddings, upload validation and input validation | — | `tests/aiProviders.test.js`, `tests/aiUpload.test.js` (new), `tests/ai.test.js` |

### Phase 2: Cost, data hygiene and streaming (implemented)
| Task | Files | Behavior |
|---|---|---|
| **Daily AI limit per user** (free 20 · plus 50 · pro/lifetime 200 · admin unlimited, UTC day) | `config/entitlements.js`, `middleware/aiQuotaMiddleware.js` (new), `routes/aiRoutes.js` | Counts only successful requests that reached a model; cached and failed responses are free. Over the limit: **429** `AI_QUOTA_EXCEEDED` with `Retry-After`. Headers `X-AI-Quota-Limit` / `-Remaining` on every AI response. During the promo (until 2026-12-25) free users get plus limits. |
| **Weekly digest cache** (6 h) | `controllers/aiController.js`, `weeklyDigestService.js` | Every dashboard visit used to trigger an LLM call. Rule-based fallbacks aren't cached, so the next visit retries the AI. The response gains `aiGenerated`. |
| **Delete a document** `DELETE /api/ai/documents/:id` | controller, routes, `frontend/src/pages/StudyPage.tsx`, `aiApi.ts` | Removes the document, its chunks and its stored PDF. Another user's id returns 404. The upload toast now shows the server's reason. |
| **Vector index script** `npm run ai:vector-index [-- --apply]` | `scripts/ensureVectorIndex.js` (new) | Creates or verifies `vector_index` (768 dims, cosine, `user` filter). Check-only by default. |
| **Re-embed script** `npm run ai:reembed [-- --apply] [--all]` | `scripts/reembedDocuments.js` (new) | Fixes chunks with missing or wrong-size vectors. `--all` re-embeds everything, needed for random vectors from before the fix. Dry-run by default. |
| **Streaming chat** `POST /api/ai/chat/stream` (SSE) | providers, `fallbackProvider.js`, `chatAssistant.js`, controller, `FloatingChat.tsx`, `aiApi.ts` | Text appears as it's generated. Fallback across models and providers happens only before the first token. A 20 s idle timeout ends stalled streams. Closing the chat stops generation. Same rate-limit, entitlement, validation and quota checks as `/chat`, which is kept for NotesPage. |
| Chat history entries over 4,000 chars are truncated, not rejected | `validation/schemas.js` | One long pasted message no longer breaks every later message. |

Not done: per-feature usage dashboard in admin (usage is in the logs per call: provider, model, tokens).

### Phase 3: Evaluation (proposed)
- A small eval set (about 30 prompts per feature: chat, RAG answer, synthesis, study plan) with pass criteria, such as valid JSON, grounded in context, and right length. Run it before changing models or prompts.

---

## 4. Behavior after Phase 1

| Situation | Before | After |
|---|---|---|
| Healthy Gemini | 404 on every call, so canned text | Real answers from `gemini-3.8-flash` |
| Primary model overloaded (503) | Canned text, and the breaker may open | Next Gemini model, then Claude (if configured) |
| Study plan generation (~5 s) | Times out at 5 s, so the template plan is served | Completes (45 s budget) |
| Output cut off | Parse error, so the template is served silently | Detected (`truncated`) and retried on the next provider |
| PDF upload while embeddings fail | Stored with random vectors | Upload returns **503**, the document is rolled back, nothing is stored |
| Scanned (image-only) PDF | An empty document is created | **422** "no extractable text" |
| Non-PDF upload | Parser error, so 500 | **400** "Only PDF files are supported" |
| No AI keys in production | `[Mock AI Response …]` shown | Each feature's honest fallback ("AI is temporarily unavailable") |
| Oversized chat message or spoofed history role | Sent to the LLM | **400** validation error |

API response shapes are unchanged.

---

## 5. Live verification (2026-11-19, real keys from `backend/.env`)

| Check | Result |
|---|---|
| Stale `DEFAULT_LLM_MODEL=gemini-1.5-flash` | 404 detected, model skipped for the rest of the process |
| `gemini-3.8-flash` | Hung until the timeout (overloaded), so it failed over |
| `gemini-3.5-flash` | 503, so it failed over |
| `gemini-3.5-flash-lite` | **Real chat answer returned** |
| Embeddings | 768 dims, unit norm, 2 texts in one call (380 ms) |
| Claude | **401 invalid x-api-key.** The `ANTHROPIC_API_KEY` in `.env` is not valid. The chain skipped it and disabled it for the process. |
| Study plan during a full Gemini 503 spike | Template fallback served (no Claude, because the key is invalid) |

Gemini's paid-tier models were overloaded during testing. A valid Claude key is what keeps study plans and syntheses real during those spikes.

## 6. Rollout checklist
1. Set on Render: `GEMINI_MODEL=gemini-3.8-flash`, and **delete** `DEFAULT_LLM_MODEL` (a stale value now only costs one 404 at startup). Replace `ANTHROPIC_API_KEY` with a **valid** key from console.anthropic.com, and optionally set `ANTHROPIC_MODEL=claude-haiku-5-5` to make the fallback cheap.
2. Deploy the backend. Check the logs for `[AI] provider chain: gemini → anthropic`.
3. Smoke test: chat, regenerate the study plan, upload a PDF, ask a RAG question, check the weekly digest.
4. Once Atlas is reachable: `npm run ai:vector-index -- --apply`, then `npm run ai:reembed -- --apply --all` (re-embeds documents uploaded before the fix).
