# Feature 24: 1M-User Senior Scalability Architecture & System Design

Provide an enterprise-grade, senior-architected scalability blueprint and system design to scale StudyAlone from its current MVP stage to **1,000,000 registered users** with **50,000–100,000 peak concurrent connected users (CCU)**. The plan establishes horizontal WebSocket clustering with Redis adapters, an $O(\log N)$ sorted set leaderboard engine, tuned MongoDB connection pooling with read-write segregation, domain-driven modular boundaries (DDD), multi-tier sliding window rate limiting, circuit breakers, and comprehensive observability.

---

## User Review Required

> [!IMPORTANT]
> **Redis & Memory Fallback Strategy**:
> To ensure seamless developer experience and zero-dependency CI runs, all distributed features (`DistributedPresence`, `LeaderboardCacheService`, and Redis clustering) are implemented using a **Port-and-Adapter pattern** (`cacheClient.js`). If `REDIS_URL` is configured, it operates as a production-grade Redis cluster proxy. If unconfigured or unavailable, it gracefully falls back to an in-process, high-performance Map-based sorted set simulator with zero crashes.

> [!NOTE]
> **Database Pool Sizing**:
> MongoDB connection pooling in `backend/src/config/db.js` will be elevated from `maxPoolSize: 10` to `maxPoolSize: 50` (configurable via `MONGO_MAX_POOL_SIZE` env var) to prevent socket starvation under 10k QPS peak loads across clustered Node.js worker processes.

---

## Target Scale & Performance SLAs

| Dimension | Target Specification |
| :--- | :--- |
| **Total Registered Accounts** | 1,000,000 users |
| **Peak Concurrent Users (CCU)** | 50,000 - 100,000 simultaneous connections |
| **WebSocket Connections** | 75,000 active persistent sockets across focus rooms, chat, and presence |
| **HTTP Request Throughput** | 10,000 Requests/Second (QPS peak) |
| **Database Operations** | 15,000 Reads/sec, 3,500 Writes/sec |
| **API Latency SLA** | p50 < 25ms, p95 < 80ms, p99 < 180ms |
| **Leaderboard Query SLA** | $O(\log N)$ execution; p99 < 5ms (zero collection scans) |
| **System Availability** | 99.99% uptime target with zero-downtime rolling deploys |

---

## Architectural Pillars

### 1. Horizontal WebSocket Clustering & Pub/Sub Mesh
- Multi-node stateless Express + Socket.IO workers behind a Layer 7 Application Load Balancer (ALB).
- Inter-node message fanout for focus rooms (`study-nest-*`), friends DMs (`user:<userId>`), and presence updates via Redis Pub/Sub mesh.
- Cluster-wide multi-device presence tracking in `DistributedPresence.js`:
  - Maintains `Map<userId, Set<socketId>>` locally to handle users with multiple tabs/devices (Web, Mobile PWA, Chrome Extension).
  - Distributed `presence:{userId}` key in Redis with 120s TTL and heartbeat refresh.
  - Debounced disconnect logic ensuring users are only marked offline when all sockets across all nodes close.
- Ingress WebSocket frame throttling (token bucket limit of 20 events/sec/client) to prevent flood attacks.

### 2. $O(\log N)$ High-Throughput Leaderboard Engine
- Migrate daily, weekly, monthly, and Campus Hub rankings from expensive MongoDB `$group`/`$sort` aggregation queries to Redis Sorted Sets (`ZADD`, `ZINCRBY`, `ZREVRANGE`, `ZREVRANK`, `ZSCORE`).
- Temporal key partitioning: `lb:daily:YYYY-MM-DD`, `lb:weekly:YYYY-Www`, `lb:monthly:YYYY-MM`, `lb:global`, `lb:hub:<streamId>`.
- Dual-tier response caching:
  - Top 50 JSON response memoized under `payload:lb:*` with a 15–30s TTL to protect against the thundering herd problem.
  - Direct individual rank lookup in $O(\log N)$ using `ZREVRANK`.
- Atomic focus increments on session completion via `recordSessionFocus()`.

### 3. Database Connection Pooling & Read-Write Segregation
- Tune Mongoose connection settings in `config/db.js`:
  - `maxPoolSize: 50` (or `MONGO_MAX_POOL_SIZE`), `minPoolSize: 10`, `maxIdleTimeMS: 30000`, `waitQueueTimeoutMS: 5000`.
- Read-Write Segregation:
  - Direct transactional writes (auth, sessions, chat persistence, payments) to MongoDB Primary replica.
  - Route read-heavy, analytical, and public profile queries to `secondaryPreferred` to reduce primary CPU load by ~70%.
- Enforce `.lean()` and targeted `.select()` projections across all high-frequency read queries to eliminate Mongoose document hydration overhead.

### 4. Domain-Driven Modular Decomposition (DDD)
- Formalize 5 distinct bounded contexts with clean interfaces:
  1. **Identity & Entitlements**: Auth, User Profiles, Razorpay Payments, Subscription Gating.
  2. **Focus & Retrospectives**: Pomodoro Engine, Session Records, Learning Journal, Retrospectives.
  3. **Collaboration & Mesh**: Focus Rooms, Multi-Channel Chat, Friends DMs, Distributed Presence.
  4. **Gamification & Engagement**: XP Engine (Levels 1-15), 21-Badge Shelf, Streaks, $O(\log N)$ Leaderboards.
  5. **Cognitive AI & Extensions**: Gemini Synthesizer, Active Recall, Focus Guardian, YouTube Sidecar.

### 5. Multi-Tier Traffic Control & Circuit Breaking
- Redis-backed sliding window rate limiters:
  - Auth: 10 req / 15 min per IP.
  - AI endpoints: 10 req / min per user token.
  - General API: 120 req / min per IP.
- Circuit breaker policy on external upstream APIs (Google Gemini, Razorpay):
  - 5000ms timeout threshold, tripping to OPEN on 50% failure rate over a 10-call window, gracefully serving cached study sheets or offline fallbacks.

### 6. Production Observability & Health Probes
- Correlation IDs (`x-request-id`) injected into HTTP headers and WebSocket handshake context.
- Two-stage production health endpoints:
  - `GET /health` (Liveness probe for container orchestrators).
  - `GET /health/ready` (Readiness probe verifying MongoDB connection state, Redis ping, event loop lag < 100ms, and memory thresholds).

---

## Proposed Changes

### Infrastructure & Caching

#### [MODIFY] [cacheClient.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/infrastructure/cache/cacheClient.js)
- Ensure comprehensive Sorted Set commands (`zadd`, `zrevrange`, `zrevrank`, `zscore`, `zincrby`), Pub/Sub (`publish`, `subscribe`), and TTL eviction.
- Verify graceful in-memory fallback when Redis is absent.

#### [MODIFY] [redisAdapter.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/infrastructure/cache/redisAdapter.js)
- Ensure robust connection retry strategy and cluster support.

---

### Database Configuration

#### [MODIFY] [db.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/config/db.js)
- Configure production-grade connection pool options (`maxPoolSize: 50`, `minPoolSize: 10`, `maxIdleTimeMS: 30000`, `waitQueueTimeoutMS: 5000`).
- Add environment variable overrides (`MONGO_MAX_POOL_SIZE`, `MONGO_MIN_POOL_SIZE`).

---

### Real-Time WebSockets & Distributed Presence

#### [MODIFY] [distributedPresence.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/sockets/distributedPresence.js)
- Ensure multi-device socket tracking with debounce window on disconnect.
- Wire Redis Pub/Sub events for cluster-wide status broadcast.

#### [MODIFY] [index.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/sockets/index.js)
- Initialize Redis adapter / cluster mesh when Redis is enabled.
- Connect `distributedPresence` into connection and disconnection lifecycles.

---

### Services & Controllers

#### [MODIFY] [leaderboardCacheService.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/services/leaderboardCacheService.js)
- Verify $O(\log N)$ sorted set calculations for daily, weekly, monthly, global, and campus stream hubs.
- Implement atomic `recordSessionFocus` score increments.

#### [MODIFY] [leaderboardController.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/controllers/leaderboardController.js)
- Connect controller directly to `leaderboardCacheService` with fallback to database aggregation for cold starts.

---

### Health & Observability

#### [MODIFY] [app.js](file:///home/codxbrexx/DS/Deep_Study/backend/src/app.js)
- Mount `GET /health` and `GET /health/ready` deep readiness probe checking DB connection, Redis status, and event loop responsiveness.

---

### Documentation & Blueprints

#### [NEW] [IMPLEMENTATION.md](file:///home/codxbrexx/DS/Deep_Study/IMPLEMENTATION.md)
- Complete, publication-quality 15-year engineering blueprint and system design document detailing all 6 architectural pillars, data flows, topology diagrams, and scalability benchmarks.

#### [MODIFY] [current-feature.md](file:///home/codxbrexx/DS/Deep_Study/blueprint/context/current-feature.md)
- Align the active Blueprint feature context with Feature 24: 1M-User Senior Scalability Architecture & System Design.

#### [NEW] [24-1m-user-senior-scalability-architecture.md](file:///home/codxbrexx/DS/Deep_Study/blueprint/history/features/24-1m-user-senior-scalability-architecture.md)
- Archive the completed architectural specification into the Blueprint feature history.

---

## Verification Plan

### Automated Tests
1. **Scalability & Cache Engine Unit Tests**:
   - Create `backend/tests/scalability.test.js` validating:
     - $O(\log N)$ Sorted Set ZADD, ZREVRANGE, ZREVRANK, and ZSCORE in `cacheClient`.
     - Multi-device socket tracking and debounced disconnect in `DistributedPresence`.
     - MongoDB connection pool configuration.
     - `GET /health` and `GET /health/ready` probe responses.
   - Run tests:
     ```bash
     cd backend && npm test
     ```

2. **Master Pre-Production QA Runner**:
   - Run the comprehensive 5-phase QA runner:
     ```bash
     node qa/qa-runner.js
     ```
   - Verify 100% pass rate across:
     - Phase 1: Security & Secrets Audit.
     - Phase 2: Type Safety & Syntax Integrity (`tsc -b`, `node -c`).
     - Phase 3: Automated Test Suites (Jest Backend + Vitest Frontend).
     - Phase 4: Design & Iconography Policy.
     - Phase 5: Production Build Verification.

### Manual / Architectural Verification
- Verify that Redis fallback works smoothly without errors when `REDIS_URL` is unset.
- Verify health check endpoints (`/health` and `/health/ready`) return appropriate status payloads.
