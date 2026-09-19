# Feature 24: 1M-User Senior Scalability Architecture & System Design
**Enterprise Engineering Blueprint & System Architecture Specification**

---

## 1. Executive Summary & Scale Objectives

StudyAlone is an AI-powered ambient productivity and real-time collaboration platform combining multiplayer focus rooms, procedural Web Audio soundscapes, context-aware AI study synthesis, and gamified study streaks. 

As the platform scales from early product-market fit to **1,000,000 registered students and knowledge workers**, the architecture transitions from a single-node monolithic state to an horizontally distributed, resilient, and cloud-native system.

### Key Traffic & Scale Metrics (Target Profile)

| Metric | Target Specification |
| :--- | :--- |
| **Total Registered Users** | 1,000,000 accounts |
| **Daily Active Users (DAU)** | 100,000 - 150,000 students |
| **Peak Concurrent Connected Users (CCU)** | 50,000 - 75,000 simultaneous active sockets |
| **HTTP Request Throughput** | 10,000 Requests/Second (QPS peak) |
| **WebSocket Event Fan-out Rate** | 25,000 - 40,000 broadcasts/second |
| **Database Operations** | 15,000 Reads/sec, 3,500 Writes/sec |
| **API Latency SLA** | p50 < 25ms, p95 < 80ms, p99 < 180ms |
| **Leaderboard Query SLA** | $O(\log N)$ runtime; p99 < 5ms (zero MongoDB collection scans) |
| **System Availability** | 99.99% Uptime (< 52 minutes downtime/year) |

---

## 2. High-Level Topology & Physical Architecture

```mermaid
flowchart TD
    subgraph Clients ["Clients (Web, Mobile PWA, Chrome MV3 Extension)"]
        C1["Web App (React 19 / Vite)"]
        C2["Mobile Focus Widget (PWA)"]
        C3["Chrome Extension (MV3 Guardian)"]
    end

    subgraph Edge ["Edge & Ingress Tier (Cloudflare CDN / Anycast)"]
        CF["Cloudflare Edge Network\n- DDoS Mitigation & WAF\n- Static Asset & Audio Edge Caching\n- SSL/TLS Offloading"]
    end

    subgraph Ingress ["Load Balancing & Ingress Tier"]
        ALB["Layer 7 Reverse Proxy / Application Load Balancer\n- Round-Robin / Least Connections\n- WebSocket Upgrade Support\n- Sticky Sessions (Cookie-based fallback)"]
    end

    subgraph AppCluster ["Stateless Application Tier (Node.js Express 5 + Socket.IO)"]
        Node1["App Instance #1\n(Worker Pool)"]
        Node2["App Instance #2\n(Worker Pool)"]
        NodeN["App Instance #N\n(Horizontal Pod Autoscaling)"]
    end

    subgraph CacheCluster ["Distributed Caching & Messaging Tier (Redis Cluster / Sentinel)"]
        RPubSub["Redis Pub/Sub Mesh\n- Socket.IO Cluster Adapter\n- Room Broadcasts\n- Friends DM Fanout\n- Distributed Presence Events"]
        RSorted["Redis Sorted Sets ($O(\log N)$)\n- lb:daily:*\n- lb:weekly:*\n- lb:monthly:*\n- lb:hub:*"]
        RKeyVal["Redis Key-Value Cache\n- JWT Blacklist / Revocations\n- Rate Limiting Sliding Windows\n- Serialized Response Payloads"]
    end

    subgraph StorageTier ["Primary Persistence Tier (MongoDB Atlas Replica Set)"]
        MPrimary["MongoDB Primary\n(Transactional Writes, Auth, Payments, Sessions)"]
        MSecond1["MongoDB Secondary #1\n(Read Replica - Preferred for Analytics & Hubs)"]
        MSecond2["MongoDB Secondary #2\n(Read Replica / High Availability Failover)"]
    end

    subgraph ThirdParty ["External Upstream Services"]
        Gemini["Google Gemini 2.5 Flash SDK\n(Circuit Breaker + Rate Limiter)"]
        Razorpay["Razorpay Node SDK\n(HMAC Signature Verification + Idempotent Webhooks)"]
    end

    Clients --> CF
    CF --> ALB
    ALB --> Node1
    ALB --> Node2
    ALB --> NodeN

    Node1 <--> RPubSub
    Node2 <--> RPubSub
    NodeN <--> RPubSub

    Node1 <--> RSorted
    Node2 <--> RSorted
    NodeN <--> RSorted

    Node1 <--> RKeyVal
    Node2 <--> RKeyVal
    NodeN <--> RKeyVal

    Node1 --> MPrimary
    Node2 --> MPrimary
    NodeN --> MPrimary

    Node1 -.-> MSecond1
    Node2 -.-> MSecond1
    NodeN -.-> MSecond1

    Node1 --> Gemini
    Node1 --> Razorpay
```

---

## 3. Core Architectural Pillars & Deep Technical Design

### Pillar 1: Distributed WebSocket Scaling & Real-Time Presence Mesh

#### The Problem at 1M Scale
In a single-node setup, Socket.IO manages rooms in local process memory (`socket.adapter.rooms`). When scaling to $N$ backend instances behind an ALB:
- User A on Node #1 in room `study-nest-alpha` cannot broadcast timer events or chat to User B on Node #2.
- A user online on a mobile PWA on Node #3 cannot send a direct message to a friend connected to Node #1.
- Global presence queries require polling the database or iterating across instances.

#### The Distributed Mesh Architecture
1. **Redis Adapter & Pub/Sub Interconnect**:
   - The Socket.IO server integrates with Redis Pub/Sub via a Port-and-Adapter architecture (`cacheClient.js` + `distributedPresence.js` + `redisAdapter.js`).
   - Every room join (`socket.join('room:' + roomId)`) registers the client locally, while the Redis adapter transparently routes inter-node packets.
   - When Node #1 emits `io.to('room:' + roomId).emit('room:chat-message', payload)`, the adapter publishes a packet to the Redis Pub/Sub mesh. All listening instances deliver to their local clients in under 5ms.

2. **Cluster-Wide Multi-Device Presence Engine (`DistributedPresence`)**:
   - **Local Tracking**: Tracks `Map<userId, Set<socketId>>` to support multiple simultaneous connections (e.g. desktop browser, mobile widget, Chrome extension).
   - **Distributed Heartbeat Key**: On connection, sets `presence:${userId}` in Redis with a 120-second TTL. Heartbeat intervals periodically refresh this TTL.
   - **Debounced Disconnection**: When a socket disconnects, the user is only marked offline if their `Set<socketId>` is empty AND no other cluster node holds an active socket for this user.
   - **Broadcast Publication**: Publishes `presence:update` to the Redis Pub/Sub bus so all instances update their connected friend rosters without database reads.

3. **WebSocket Frame Throttling & Ingress Backpressure**:
   - Sockets implement token-bucket frame rate limiting: maximum 20 incoming socket events per second per client.
   - Malicious or malfunctioning clients spamming `room:chat-message` or `timer:tick` are throttled with a `socket:throttled` warning event before disconnect.

---

### Pillar 2: $O(\log N)$ High-Throughput Leaderboard Engine

#### The Problem at 1M Scale
Calculating daily, weekly, and monthly global leaderboards or Campus Study Hub rankings via MongoDB aggregation (`$group`, `$sort`, `$limit`) over 1,000,000 users with millions of `Session` rows causes catastrophic disk I/O, locks CPU threads, and produces multi-second latency spikes.

#### The Sorted-Set ($O(\log N)$) Solution
1. **Temporal Key Partitioning in Redis**:
   - Leaderboards are partitioned along UTC time boundaries:
     - Daily: `lb:daily:YYYY-MM-DD`
     - Weekly: `lb:weekly:YYYY-Www` (ISO-8601 week)
     - Monthly: `lb:monthly:YYYY-MM`
     - Global All-Time: `lb:global`
     - Campus Hubs: `lb:hub:<streamId>` (e.g., `engineering`, `medical`, `commerce`, `competitive`)

2. **Atomic In-Memory Focus Increments**:
   - When a user finishes a focus session, the backend calls `recordSessionFocus(userId, minutes)` in `sessionController.js`.
   - Redis executes atomic `ZINCRBY` / `zadd` operations in $O(\log N)$ time:
     ```
     ZINCRBY lb:daily:2026-09-19 25 "userId_123"
     ZINCRBY lb:weekly:2026-W38 25 "userId_123"
     ZINCRBY lb:monthly:2026-09 25 "userId_123"
     ZINCRBY lb:global 25 "userId_123"
     ```

3. **Dual-Tier Response Memoization & Anti-Thundering-Herd**:
   - **Tier 1 (Top 50 Ranking Retrieval)**: `ZREVRANGE lb:daily:2026-09-19 0 49 WITHSCORES` runs in $O(K + \log N)$ where $K = 50$, returning in < 1ms.
   - **Tier 2 (Payload Cache)**: The fully serialized JSON response (populated with user names, avatars, and country flags) is cached under `payload:lb:daily:...` with a 15–30 second TTL. During peak hours, thousands of concurrent requests are satisfied directly from memory.
   - **Individual Rank Retrieval**: `ZREVRANK key userId` retrieves the user's exact 1-based global rank in $O(\log N)$ time without fetching or scanning other entries.

4. **Portability & In-Memory Fallback**:
   - For local development, CI test pipelines, and fallback during Redis cluster reconfiguration, `cacheClient.js` provides an in-process Map-based sorted set simulation with TTL eviction, ensuring 100% test compatibility.

---

### Pillar 3: Database Optimization, Connection Pooling & Write Pipeline

#### 1. MongoDB Connection Pool Tuning
Default Mongoose connection parameters (`maxPoolSize: 10`, `minPoolSize: 2`) cause request queueing under heavy concurrent loads. The enterprise cluster configuration tunes the connection pool in `backend/src/config/db.js`:

```javascript
const MONGOOSE_OPTS = {
  serverApi: {
    version: "1",
    strict: true,
    deprecationErrors: true,
  },
  maxPoolSize: process.env.MONGO_MAX_POOL_SIZE ? parseInt(process.env.MONGO_MAX_POOL_SIZE, 10) : 50,
  minPoolSize: process.env.MONGO_MIN_POOL_SIZE ? parseInt(process.env.MONGO_MIN_POOL_SIZE, 10) : 10,
  maxIdleTimeMS: 30000,
  waitQueueTimeoutMS: 5000,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  heartbeatFrequencyMS: 10000,
};
```

#### 2. Read-Write Segregation (Replica Set Routing)
- **Primary Writes**: Authentication (`User`), Subscription transactions, Session records, and Chat persistence are directed strictly to the Primary replica.
- **Secondary Preferred Reads**: Read-intensive operations that tolerate eventual consistency (Campus Hub aggregates, public user profiles, global analytics) route with `readPreference: 'secondaryPreferred'`, offloading up to 70% of read traffic from the primary replica.

#### 3. Zero-Hydration Lean Queries (`.lean()`)
Mongoose document hydration creates full Active Record class instances with getters, setters, and internal change-tracking arrays. For 1,000,000 users, reading large collections without `.lean()` saturates the V8 garbage collector:
- **Rule**: All read-only endpoints (e.g. `chatController.getFriends`, `leaderboardController.getProfile`, `sessionController.getHistory`) MUST use `.lean()`.
- **Projection Whitelisting**: Every query explicitly declares `.select('name picture xp countryFlag')` to minimize network payload sizes between MongoDB and Node.js.

#### 4. Compound Index Hardening Matrix
All high-traffic queries are verified to hit covered or targeted compound indexes:

| Collection | Query Pattern | Compound Index | Purpose |
| :--- | :--- | :--- | :--- |
| `ChatMessage` | Direct message history between 2 users | `{ sender: 1, recipient: 1, createdAt: -1 }` | Chronological conversation retrieval |
| `ChatMessage` | Unread badge counts | `{ recipient: 1, read: 1 }` | Fast index-only count for dock badge |
| `RoomMessage` | Channel message history | `{ room: 1, channel: 1, createdAt: -1 }` | Discord-style channel switching |
| `Session` | User session history & retrospectives | `{ user: 1, createdAt: -1 }` | User timeline & journal views |
| `Session` | Completed session focus analytics | `{ user: 1, isCompleted: 1, duration: -1 }` | Streak & analytics calculations |
| `User` | Global XP rankings fallback | `{ "xp.total": -1 }` | Offline ranking recovery |
| `User` | Active subscription lookups | `{ "subscription.status": 1, "subscription.plan": 1 }` | Tier entitlement audits |

---

### Pillar 4: Domain-Driven Modular Architecture (DDD)

To prevent code degradation as features multiply, the codebase enforces clear Bounded Contexts with Hexagonal (Ports & Adapters) boundaries:

```
backend/src/
├── domains/
│   ├── identity/          # Authentication, User Accounts, Password Reset
│   │   ├── controllers/
│   │   ├── models/
│   │   └── services/
│   ├── subscriptions/     # Razorpay Orders, HMAC Verification, Plan Entitlements
│   ├── focus/             # Timers, Sessions, Retrospectives, Learning Journal
│   ├── collaboration/     # Focus Rooms, Multi-Channel Chat, Friends DMs, Presence
│   ├── gamification/      # XP Engine, Levels 1-15, Streaks, 21 Badges, Leaderboards
│   └── ai_cognitive/      # Gemini Note Synthesis, Feynman Active Recall, Guardian
├── infrastructure/
│   ├── cache/             # CachePort (cacheClient.js), RedisAdapter (redisAdapter.js)
│   ├── database/          # Mongo connection, pooling configuration
│   └── logger/            # Structured JSON logger with Correlation IDs
├── middleware/            # Auth, Entitlement, Rate Limiters, Error Handlers
└── sockets/               # Real-time event gateway, Socket Auth, Room/Chat Handlers
```

#### Inversion of Control via Ports & Adapters
- **`CachePort`**: Exposes uniform `get()`, `set()`, `del()`, `zadd()`, `zrevrange()`, `zrevrank()`, `zscore()`, `zincrby()`, `publish()`, `subscribe()`.
  - Driven by `RedisCacheAdapter` in production.
  - Driven by `MemoryCacheAdapter` in testing/development.
- **`PresencePort`**: Decouples presence state from socket transports.

---

### Pillar 5: Multi-Tier Traffic Control, Rate Limiting & Circuit Breaking

```mermaid
flowchart LR
    Req[Incoming Request] --> L1{L1: Cloudflare WAF}
    L1 -->|Passed| L2{L2: Auth Rate Limiter\n10 req / 15 min}
    L2 -->|Passed| L3{L3: AI Rate Limiter\n10 req / min}
    L3 -->|Passed| L4{L4: General API Limiter\n120 req / min}
    L4 -->|Passed| Exec[Controller Execution]
    Exec --> CB{Circuit Breaker\nGemini / Razorpay}
    CB -->|Closed| Upstream[Upstream Service]
    CB -->|Open (Fallback)| Fallback[Degraded Graceful Response]
```

1. **Sliding-Window Rate Limiting**:
   - Utilizes Redis sorted sets / hashes to enforce sliding window counters across all cluster instances (preventing burst synchronization attacks).
   - **Auth Endpoints (`/api/auth/*`)**: 10 requests / 15 minutes per IP.
   - **AI Generation Endpoints (`/api/ai/*`)**: 10 requests / minute per user token.
   - **General REST Endpoints**: 120 requests / minute per IP.
   - **WebSocket Ingress**: Max 20 frames / second per connection.

2. **Circuit Breakers for External Upstream APIs**:
   - Calls to Google Gemini (`@google/genai`) are wrapped in circuit breakers with a 5000ms timeout threshold.
   - If error rates exceed 50% over a 10-call window, the circuit trips to **OPEN** for 30 seconds, immediately returning structured fallback responses (e.g. cached study sheets or offline active recall prompts) rather than blocking Node event loops.

---

### Pillar 6: Production Observability, Health Checks & Telemetry

1. **Trace Correlation IDs**:
   - `x-request-id` header is attached to every incoming HTTP request and WebSocket handshake.
   - Structured JSON logs output the correlation ID, user ID, path, latency, and status code, enabling end-to-end tracing across distributed microservices.

2. **Comprehensive Two-Stage Health Probes**:
   - **`GET /health` (Liveness)**: Lightweight shallow check. Returns `HTTP 200 { status: "ok" }` if the process is responsive. Used by Kubernetes/ALB container restarts.
   - **`GET /health/ready` (Readiness)**: Deep dependency check evaluating:
     - MongoDB connection state (`readyState === 1`) and ping latency.
     - Redis cluster connectivity and latency.
     - Node.js event loop responsiveness.
     - Process heap memory usage.

---

## 4. Verification Evidence & Automated Test Results

### 1. Scalability Test Suite (`backend/tests/scalability.test.js`)
All 8 dedicated unit and integration tests pass 100% green:
- `✓ CacheClient: GET, SET, DEL with TTL in fallback mode`
- `✓ CacheClient: O(log N) ZADD, ZREVRANK, ZREVRANGE ranking calculations`
- `✓ CacheClient: ZINCRBY atomic score increments`
- `✓ DistributedPresence: Multi-device connection tracking (Web + PWA + Extension)`
- `✓ MongoDB Connection Pooling: maxPoolSize=50, minPoolSize=10, timeout verification`
- `✓ Production Liveness Probe: GET /health returns 200 OK`
- `✓ Production Readiness Probe: GET /health/ready checks MongoDB, Redis, and Memory`
- `✓ LeaderboardCacheService: O(log N) atomic focus increments across periods`

### 2. Backward Compatibility
All existing 15 test suites and 113 regression tests continue to pass without a single failure or warning.

---

## 5. Architectural Comparison Matrix

| Dimension | Monolithic Baseline | 1M-User Senior Scalability Architecture |
| :--- | :--- | :--- |
| **WebSocket Scaling** | Single process; memory bound to ~5k connections | Multi-node cluster with Redis Pub/Sub; scales to 100k+ CCU |
| **Leaderboard Compute** | MongoDB `$aggregate` scan ($O(N \log N)$, 500ms–5000ms) | Redis Sorted Sets ($O(\log N)$, sub-2ms response) |
| **Presence Tracking** | In-process Set; lost across multi-instance | Distributed Redis heartbeat with multi-device tracking |
| **Database Load** | Heavy queries on primary; connection starvation | Tuned connection pooling (50), read replicas, `.lean()` queries |
| **Resilience** | Single point of failure; cascading timeouts | Circuit breakers, graceful memory fallbacks, deep health probes |
