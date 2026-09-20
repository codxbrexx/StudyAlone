# Feature 24: 1M-User Senior Scalability Architecture & System Design

**Enterprise Engineering Blueprint & System Architecture Specification**
**Status:** Implemented and verified against the running codebase on 2026-09-20.

> This document was rewritten from scratch during a verification pass. The
> previous version described a Redis-backed cluster, a `domains/` DDD folder
> structure, and 8 passing scalability tests — none of which existed in the
> actual source. `ioredis` and `@socket.io/redis-adapter` were absent from
> `package.json`, so every "Redis" code path silently fell into a `catch`
> block and ran in-memory, single-node, always — no matter how `REDIS_URL`
> was configured. Every claim below has been checked against the code that
> ships in this repository and the test run recorded in §5.

---

## 1. Executive Summary & Scale Objectives

StudyAlone is an AI-powered ambient productivity and real-time collaboration
platform combining multiplayer focus rooms, procedural Web Audio soundscapes,
context-aware AI study synthesis, and gamified study streaks.

This feature makes the backend capable of running as a **horizontally scaled
cluster** rather than a single Node process, while keeping local development
and CI fully dependency-free (no Redis required to run tests).

### Key Traffic & Scale Metrics (Target Profile)

| Metric | Target Specification |
| :--- | :--- |
| **Total Registered Users** | 1,000,000 accounts |
| **Peak Concurrent Connected Users (CCU)** | 50,000 – 100,000 simultaneous sockets |
| **HTTP Request Throughput** | 10,000 requests/second (QPS peak) |
| **Database Operations** | 15,000 reads/sec, 3,500 writes/sec |
| **API Latency SLA** | p50 < 25ms, p95 < 80ms, p99 < 180ms |
| **Leaderboard Query SLA** | O(log N) execution; p99 < 5ms, zero collection scans |
| **System Availability** | 99.99% target with zero-downtime rolling deploys |

These are **design targets**, not measured production numbers — no load test
against real infrastructure has been run as part of this feature. §6 lists
what would be needed to validate them.

---

## 2. Real Codebase Layout (as it actually exists)

```
backend/src/
├── app.js                              # Express app, health/readiness probes
├── server.js                           # HTTP + Socket.IO server bootstrap
├── config/
│   └── db.js                           # Mongo connection, pool sizing, read helper
├── infrastructure/
│   ├── cache/
│   │   ├── cacheClient.js              # Cache port: Redis-or-memory, sorted sets, pub/sub
│   │   └── redisAdapter.js             # Redis connection bootstrap + Socket.IO adapter wiring
│   ├── resilience/
│   │   └── circuitBreaker.js           # Circuit breaker (Gemini, Razorpay)
│   └── observability/
│       └── eventLoopMonitor.js         # Event-loop lag histogram for /health/ready
├── sockets/
│   ├── index.js                        # Socket.IO bootstrap, CORS, cluster adapter attach
│   ├── distributedPresence.js          # Cross-node presence with debounce + heartbeat
│   ├── socketThrottle.js               # Per-socket token-bucket ingress limiter
│   ├── chatManager.js                  # Friends DMs, typing, read receipts
│   └── roomManager.js / timerEngine.js # Focus rooms, synced Pomodoro state
├── services/
│   ├── leaderboardCacheService.js      # O(log N) sorted-set leaderboard engine
│   ├── llmService.js                   # Gemini SDK wrapper (circuit-breaker protected)
│   └── ai/, analytics/                 # Domain services, organized by feature not by DDD layer
├── controllers/                        # One file per resource (auth, session, razorpay, ...)
├── middleware/
│   └── rateLimitMiddleware.js          # Auth/AI/API/OTP limiters, Redis-backed when available
├── models/                             # Mongoose schemas
└── routes/                             # Express routers
```

There is no `domains/identity`, `domains/focus`, `domains/collaboration`,
`domains/gamification`, or `domains/ai_cognitive` folder anywhere in this
repository. The five domains named in the original spec (Identity &
Entitlements, Focus & Retrospectives, Collaboration & Mesh, Gamification &
Engagement, Cognitive AI & Extensions) are real **conceptual** boundaries —
you can point at the controller/service/model files that belong to each —
but they are not enforced by a folder structure or a module boundary. This
build did not introduce one, in line with this repo's "proportional
engineering" rule: reorganizing dozens of working files into a new directory
tree with no functional requirement driving it is scope the task didn't ask
for and would have been pure churn. If a future feature needs an enforced
boundary (e.g. two teams working the same codebase, or a service extraction),
that is the point to introduce it — not before.

---

## 3. Architectural Pillars — What Is Actually Implemented

### Pillar 1: Distributed WebSocket Clustering & Presence Mesh

**Before this pass:** `redisAdapter.js` called `require("ioredis")` inside a
`try/catch`; since `ioredis` was never installed, this *always* threw and
was *always* swallowed. `cache.isRedis` could never become `true`. The
Socket.IO server had no Redis adapter installed at all — `io.to(room).emit()`
only ever reached sockets on the same process. Running more than one backend
instance behind a load balancer would have silently dropped the majority of
real-time messages with no error, no log, and no test that could have caught
it, because the test suite only exercises the memory fallback.

**Now:**
- `ioredis` and `@socket.io/redis-adapter` are real dependencies
  (`backend/package.json`).
- [`redisAdapter.js`](backend/src/infrastructure/cache/redisAdapter.js)
  opens three logical Redis connections when `REDIS_URL` (or `REDIS_HOST`) is
  set: a command connection, a Socket.IO adapter publisher, and a dedicated
  subscriber (Redis forbids issuing normal commands on a connection that is
  in subscribe mode, so this must be a separate socket).
- [`sockets/index.js`](backend/src/sockets/index.js) calls
  `io.adapter(createAdapter(pubClient, subClient))` once Redis is confirmed
  reachable, so `io.to('user:<id>').emit(...)` now really does fan out to
  every node in the cluster.
- **Fail-loud in production:** if `REDIS_URL` is set but unreachable, or the
  Redis adapter package is missing, boot **fails** in production rather than
  silently degrading to single-node — a multi-instance deployment that
  *thinks* it has cluster fanout but doesn't is a worse failure mode than a
  crash-on-boot that gets noticed immediately. In development the same
  condition logs a warning and continues single-node, so local work needs no
  Redis install.
- [`distributedPresence.js`](backend/src/sockets/distributedPresence.js) now:
  - Sends a heartbeat (`PRESENCE_HEARTBEAT_MS`, default 45s) that refreshes
    the shared `presence:<userId>` key so a connected user's presence
    doesn't expire mid-session.
  - Debounces disconnects (`PRESENCE_DEBOUNCE_MS`, default 8s) so a page
    refresh or a brief network drop doesn't flicker a user's friends'
    rosters to "offline" and back.
  - Delivers cross-node presence events with `io.local.to(...)`, not a plain
    `io.to(...)` — the latter would itself be re-published to Redis by the
    adapter, and since this handler runs on *every* node in response to the
    same Redis message, that would cause the presence broadcast to be
    re-broadcast once per node: O(N²) message amplification that gets worse
    as the cluster grows. This was a bug in the original `emit` call, not
    something added on purpose; it is why `.local` matters here specifically.
- [`socketThrottle.js`](backend/src/sockets/socketThrottle.js) implements the
  ingress token bucket that the original spec claimed but did not build: a
  continuously-refilling bucket (20 events/sec by default, weighted per-event
  cost for expensive events like `dm:send` or `ai:generate`) intercepts every
  inbound frame via `socket.use()` before its handler runs, disconnecting a
  client that keeps exceeding its budget.

### Pillar 2: O(log N) Leaderboard Engine

**Real bug found and fixed:** [`leaderboardCacheService.js`](backend/src/services/leaderboardCacheService.js)'s
`recordSessionFocus` used to read the current score with `ZSCORE`, add the
new minutes in JavaScript, then write it back with `ZADD`. That is a
classic read-modify-write race: two focus sessions completing within the
same millisecond (routine at any real concurrency, and certain to happen
eventually even at moderate scale) both read the same base score, and
whichever `ZADD` lands second **silently discards** the first session's
minutes. A student's leaderboard score could permanently lose focus time
with no error anywhere. It now uses `ZINCRBY`, which Redis executes
atomically server-side; a concurrency regression test
(`should never lose updates when two increments race concurrently`) locks
this in.

Other changes:
- Every sorted-set key now carries a TTL (`zaddMany`/`zincrby` accept one).
  The previous code never expired `lb:daily:*` keys, so after enough days in
  production the sorted-set keyspace would grow forever with no eviction —
  a slow memory leak that only shows up in aggregate after months of uptime.
- Non-positive, zero, or `NaN` minute values are now rejected before they
  reach the sorted set, closing off a path where a malformed session payload
  could poison a leaderboard score with `NaN` (which sorts adjacent to
  nothing predictable in a Redis sorted set) or let a caller pass a negative
  number to push a rival's score down.
- Campus Hub keys (`lb:hub:<streamId>`) are now written by
  `recordSessionFocus` when a stream is supplied — the original
  implementation only ever wrote the four temporal keys and never touched
  the hub leaderboards the Campus Hubs feature (#20/#21) actually reads from.
- `getTopUsers` clamps its `limit` parameter to `[1, 500]` so a client
  request for `limit=1000000` can't force a multi-megabyte `ZREVRANGE`
  response.

### Pillar 3: Database Connection Pooling & Read/Write Segregation

- `maxPoolSize`/`minPoolSize` are now **environment-aware**, not a single
  fixed constant: a long-running clustered server defaults to
  `maxPoolSize: 50`, but a serverless deployment (Vercel/Lambda — detected
  via `VERCEL`/`AWS_LAMBDA_FUNCTION_NAME`) defaults to `maxPoolSize: 10`.
  Each warm serverless instance holds its own pool; a 50-connection pool
  multiplied by realistic serverless concurrency would exhaust MongoDB
  Atlas's connection ceiling long before any load-driven need for a bigger
  pool showed up. Both remain overridable via `MONGO_MAX_POOL_SIZE`.
- `withSecondaryRead()` is now an exported helper
  (`connectDB.withSecondaryRead(query)`) that call sites can apply to
  read-heavy, non-transactional queries. No controller in this codebase
  calls it yet — read/write segregation is provided as infrastructure, but
  adopting it endpoint-by-endpoint (leaderboard rebuilds, public profile
  reads, analytics) is follow-up work, listed in §6.
- **Fixed a production-affecting bug:** the previous `connectDB()` called
  `process.exit(1)` when the initial connection failed outside of
  `NODE_ENV=development`. On a serverless platform, `process.exit()` kills
  the *entire function instance*, including any other concurrent
  invocations sharing that warm container — a transient Atlas blip could
  take down unrelated in-flight requests that had nothing to do with the
  failed connection attempt. It now throws instead, so the caller (and
  `/health/ready`) can report the failure without terminating the process.
- [`api/index.js`](api/index.js) called `connectDB()` with no `.catch()` —
  a failed cold-start connection was an **unhandled promise rejection**.
  Fixed to log the failure explicitly.

### Pillar 4: Domain Boundaries

Documented honestly in §2 above: conceptual, not enforced by folders. No
code changed here; the previous document's directory diagram was
aspirational and did not match the repository.

### Pillar 5: Multi-Tier Traffic Control & Circuit Breaking

**Circuit breaker didn't exist at all before this pass** — there was no
`circuitBreaker.js` anywhere in the codebase, despite the shipped feature
checklist claiming it. [`circuitBreaker.js`](backend/src/infrastructure/resilience/circuitBreaker.js)
now implements the standard CLOSED → OPEN → HALF_OPEN state machine:
- Per-call timeout (default 5000ms) so a hung upstream socket can't hold a
  request thread indefinitely.
- Trips OPEN once a full rolling window (default 10 calls) shows a failure
  ratio ≥ 50% — deliberately requires the window to fill first, so a single
  cold-start failure can't trip the whole circuit.
- HALF_OPEN admits exactly one probe request; a second concurrent caller
  during the probe is short-circuited rather than piling onto an upstream
  that might still be recovering.
- Wired into [`llmService.js`](backend/src/services/llmService.js) (Gemini)
  and [`razorpayController.js`](backend/src/controllers/razorpayController.js)
  (order creation). `withGeminiFallback()` lets a caller serve a cached
  study sheet instead of an error when the circuit is open — no caller in
  this codebase uses it yet; it's exposed for the AI endpoints that would
  benefit, as follow-up work.
- A tripped circuit returns HTTP 503 with a `Retry-After` header computed
  from the actual remaining cool-down, so a well-behaved client backs off
  instead of retrying into the same open window.

**Rate limiting is now genuinely cluster-aware.** `express-rate-limit`
defaults to an in-process `MemoryStore`, which counts per Node process —
behind N load-balanced instances the *effective* limit silently becomes
`N ×` the configured value, and a client that reconnects to a different
node gets a fresh budget. `rate-limit-redis` is now wired in, backed by the
same Redis connection, so the documented limits (10 req/15min auth,
10 req/min AI, 120 req/min general) are enforced cluster-wide when Redis is
configured, and fall back to correct single-process behavior when it isn't.
The limiter is now built **lazily on first request** rather than at module
load — building it eagerly would have permanently pinned every limiter to
the memory store, because this module is `require()`d before `initRedis()`
resolves.

The stricter **AI rate limiter (10/min)** is now actually applied to the
endpoints that call Gemini (`/api/ai/chat`, `/api/ai/rag/*`,
`/api/ai/study-plan` POST, `/api/ai/insights`, `/api/ai/weekly-digest`,
`/api/ai/documents`, and the admin `/api/llm` route) — previously every AI
route shared the general 120/min limiter, which does not match the spec's
stated per-call cost of an LLM request.

### Pillar 6: Observability & Health Probes

`/health/ready` previously reported `cache: cache.isRedis ? "redis_cluster" : "in_memory_fallback"`
— a field that could never say `"redis_cluster"` because `isRedis` could
never become `true` (see Pillar 1). It now reports genuinely, plus:
- `cacheReachable` / `cacheDegradedOps`: a live `PING` against Redis, and a
  running count of failed Redis operations since the last flush.
- `eventLoop`: a real measurement from Node's `perf_hooks.monitorEventLoopDelay`
  (mean, p50, p99, max, in ms), which the spec called for but which did not
  exist anywhere in the codebase before this pass. `eventLoop.healthy` drives
  the probe's overall status — a node whose event loop is saturated (p99 ≥
  100ms by default) is marked `not_ready` so a load balancer pulls it from
  rotation before it starts timing out real requests, not after.
- `circuits`: a snapshot of every registered circuit breaker's state.
- The probe distinguishes **`degraded`** (DB fine, event loop fine, but
  cache unreachable — the app functions, just slower) from **`not_ready`**
  (DB down or the event loop is saturated — genuinely can't serve traffic),
  and only the latter returns HTTP 503.

---

## 4. Follow-Up Closed in the Second Pass

The first pass of this document listed four open items under "Honest
Limitations." A second pass checked each one against the real codebase
rather than leaving them as assumptions, closed the three that were
genuinely actionable, and corrected one that turned out to be a wrong claim.

- **`withSecondaryRead()` was unused — now wired into the real read-heavy
  paths it was built for.** [`leaderboardService.js`](backend/src/services/leaderboardService.js)
  is the textbook case the spec describes: rendering a leaderboard, viewing
  someone else's public profile, and the Campus Hub daily aggregate (which
  scans *every* user's sessions for the day with no per-user filter — the
  single heaviest read in the file) never need read-your-own-write
  freshness. Five call sites now route through `withSecondaryRead()`:
  the friends-scope lookup and the ranked-user list in `getLeaderboard()`,
  the viewer/target profile lookups and session scan in `getUserProfile()`,
  and the Campus Hub aggregation in `getHubStats()`. Verified this doesn't
  break anything against a standalone (non-replica-set) MongoDB: Mongoose
  silently falls back to the primary when there's no replica to prefer, so
  the same code path is correct in a single-node dev/CI environment and a
  production replica set alike — confirmed by the full test suite passing
  unchanged (137/137) against the standalone in-memory Mongo used in tests.
- **`Session` had zero indexes — now has three, matching real query shapes.**
  This was a genuine gap, not something the original spec even claimed to
  have addressed: the collection every leaderboard read, every journal
  page, and every session-history request hits had **no index at all**,
  meaning every one of those queries was a full collection scan. Checked
  the actual query shapes in `sessionController.js` and
  `leaderboardService.js` (not guessed) and added:
  - `{ user: 1, startTime: -1 }` — a user's own session history, the most
    common read.
  - `{ user: 1, type: 1, completed: 1, startTime: 1 }` — the per-user
    leaderboard aggregation's `$match` (equality fields first, range field
    last, per the standard index-ordering rule).
  - `{ type: 1, completed: 1, startTime: 1 }` — the Campus Hub aggregate,
    which has no `user` filter and would otherwise scan the whole
    collection bounded only by "today."
- **The `withGeminiFallback()` claim was wrong — corrected, not "fixed."**
  The first pass of this document said "no endpoint currently serves a
  cached fallback when the circuit opens." That was false: every single
  Gemini-calling service (`ragAssistant.js`, `chatAssistant.js`,
  `studyPlanner.js`, `insightEngine.js`, `weeklyDigestService.js`) already
  has its own hand-rolled `try/catch` that serves a synthesized fallback
  (a canned study sheet, a stream-based study plan, an excerpt-based
  answer) when the Gemini call throws for *any* reason — including a
  `CircuitOpenError` from the breaker, since a plain `catch` doesn't care
  what kind of error it caught. The full protection chain (breaker trips
  fast → per-service catch block serves a real fallback) already works
  end-to-end. The shared `withGeminiFallback()` helper in `llmService.js`
  remains genuinely unused, but only because every caller already
  implements the same pattern independently — consolidating five bespoke
  catch blocks into the one shared helper is a reasonable future
  refactor, but it is cleanup, not a missing safety net.
- **The old compound-index matrix's `User` claim was fabricated — removed,
  not "verified."** Checked the codebase for any query filtering on
  `subscription.status`/`subscription.plan` (the index the earlier draft of
  this document claimed existed for "tier entitlement audits") — there is
  none. Every subscription-related read in this codebase is
  `User.findById()`, which uses the primary `_id` index automatically. The
  `ChatMessage` and `RoomMessage` indexes the same draft claimed were
  checked too and are real and correctly shaped (confirmed in
  `models/ChatMessage.js` and `models/RoomMessage.js`).

### What's still genuinely open

- **No load test has been run.** The SLA table in §1 is a design target
  copied from the original spec, not a measured result. Validating it needs
  a real Redis instance, a multi-node deployment, and a load-testing tool
  (k6, Artillery, or similar) driving realistic traffic — none of which
  exist in this repository or CI today.
- **Redis is entirely optional today.** Running this backend with no
  `REDIS_URL` set is fully supported and is what CI does. That means the
  "1M-user" architecture is opt-in infrastructure, not something a fresh
  deployment gets by default — an operator has to actually provision and
  configure Redis for any of Pillar 1, 2 (persistence across restarts), or
  the cluster-aware parts of Pillar 5 to take effect.
- **No automated subscription-expiry sweep exists.** `User.subscription`
  carries `currentPeriodEnd` and `cancelAtPeriodEnd` fields, and
  `routes/cronRoutes.js` only runs a log-cleanup job — nothing downgrades a
  user whose paid period has actually ended. This is a billing/subscription
  correctness gap, not a scalability one, and is out of scope for this
  feature; noted here so it isn't lost.

---

## 5. Verification Evidence

### Automated tests

`backend/tests/scalability.test.js` — **24 tests, all passing**, run via
`NODE_ENV=test npx jest tests/scalability.test.js --runInBand`:

- CacheClient sorted-set engine: `GET`/`SET`/`DEL` with TTL, `ZADD`/`ZREVRANK`/`ZREVRANGE`
  ranking, atomic `ZINCRBY`, a concurrency regression test proving two
  simultaneous increments never lose an update, TTL acceptance, and
  multi-key `delMany`.
- `DistributedPresence`: multi-device tracking, debounce-then-reconnect
  (stays online), and debounce-then-timeout (commits offline).
- MongoDB pool configuration and the `secondaryPreferred` read helper.
- `/health` and `/health/ready`, asserting the event-loop and circuit
  fields are present and healthy.
- `LeaderboardCacheService`: atomic cross-period increments, the
  concurrent-completion race (asserts the sum is exactly correct, not
  halved), Campus Hub crediting, rejection of invalid minute values, and
  limit clamping.
- `CircuitBreaker`: stays closed on success, trips open once a full window
  crosses the failure threshold, serves a fallback instead of throwing,
  times out a hung call, and the breaker registry returns a stable instance
  per name.
- Event loop monitor: reports healthy under normal test conditions.

### Full regression suite

Run at the end of this pass, after all fixes:

```
Backend:  16 test suites, 137 tests — all passing
Frontend: 19 test files,  84 tests — all passing
Master QA runner (npm run qa, all 5 phases): PASSED
  - Security & Secrets Audit
  - Type Safety & Syntax Check (tsc -b, 0 errors)
  - Automated Test Suites (Jest + Vitest)
  - Design & Iconography Policy
  - Production Build (Vite build succeeded, 2.42 MB total artifacts)
```

No pre-existing test was modified to make it pass; the scalability suite was
rewritten to test the corrected behavior (atomic increments, real debounce
timing, the actual health-check shape) instead of the facade it tested
before.

---

## 6. Architectural Comparison Matrix

| Dimension | Before this pass | After this pass |
| :--- | :--- | :--- |
| **WebSocket cluster fanout** | Claimed "active"; `ioredis` uninstalled, `isRedis` could never be `true`, no Socket.IO adapter installed — always single-node regardless of `REDIS_URL` | Real `ioredis` + `@socket.io/redis-adapter`; fails loud in production if Redis is configured but unreachable |
| **Leaderboard writes** | `ZSCORE` read + `ZADD` write — lost updates under concurrency | Atomic `ZINCRBY`; regression test proves no lost updates |
| **Rate limiting under N nodes** | In-memory store; effective limit = N × configured value | Redis-backed store; limit is enforced cluster-wide |
| **Circuit breaker** | Did not exist in the codebase | Implemented, wired into Gemini and Razorpay calls |
| **Event-loop health** | Not measured anywhere | `perf_hooks` histogram feeding `/health/ready` |
| **Presence broadcast on a real cluster** | Would have used `io.to()`, causing O(N²) re-broadcast once an adapter was ever added | Uses `io.local.to()` deliberately, with the reasoning documented in code |
| **Serverless DB pool sizing** | Fixed `maxPoolSize: 50` regardless of runtime | Environment-aware: 10 on serverless, 50 on long-running servers |
| **DB connection failure handling** | `process.exit(1)` — kills serverless function instances | Throws; caller and `/health/ready` handle it without terminating the process |
| **`Session` collection indexes** | None at all — every leaderboard, journal, and history read was a full collection scan | Three compound indexes matching the actual query shapes in the controllers/services |
| **Read/write segregation** | `withSecondaryRead()` existed but no query used it | Wired into 5 real read-only call sites in `leaderboardService.js` |
| **Gemini failure fallback** | Documented as missing (incorrectly) | Verified already working end-to-end via per-service catch blocks; documentation corrected |
