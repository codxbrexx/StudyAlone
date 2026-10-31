# System Architecture Overview

StudyAlone is an AI-powered ambient productivity platform and real-time focus room ecosystem engineered for deep work, study collaboration, and intelligent learning management.

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer - React 19 + TypeScript"
        UI[UI Components<br/>Tailwind CSS + Framer Motion]
        Canvas[Ambient Focus Canvas<br/>Particle Weather + HD Environments]
        Audio[AudioEngine & Sound Strategies<br/>Strategy Pattern Procedural Synthesizer]
        State[State Management<br/>Zustand Modular Stores]
        Storage[StorageAdapter<br/>LocalStorage / Memory Adapter Pattern]
        SocketClient[Socket.IO Client<br/>Real-Time Focus Rooms]
        Auth[Auth Context]
    end
    
    subgraph "Backend - Node.js + Express"
        API[REST API Router]
        SocketServer[Socket.IO Gateway<br/>Multiplayer Focus Rooms]
        Middleware[Security & Validation Middleware<br/>JWT, Zod, Rate Limiter, Error Boundary]
        Controllers[Route Controllers<br/>Single Responsibility HTTP Handlers]
        EventBus[Domain Event Bus<br/>Observer Pattern Event Dispatcher]
        BadgeEngine[Badge Specification Engine<br/>Declarative Rule Registry]
        AIFactory[AI Provider Factory<br/>Gemini & Mock Provider Strategy]
        Services[Domain Services<br/>Leaderboard, XP, Spotify]
        Models[Mongoose Schemas & Firestore Repositories]
    end
    
    subgraph "Data & External Infrastructure"
        MongoDB[(MongoDB Atlas)]
        Firestore[(Google Cloud Firestore)]
        Redis[(Redis / Memory Cache)]
        Gemini[Google Gemini 2.0 AI]
        Spotify[Spotify Web API]
        Cloudinary[Cloudinary Media CDN]
    end
    
    UI --> Canvas
    UI --> Audio
    UI --> State
    State --> Storage
    State --> Auth
    Auth --> API
    State --> SocketClient
    SocketClient <--> SocketServer
    
    API --> Middleware
    Middleware --> Controllers
    Controllers --> EventBus
    Controllers --> BadgeEngine
    Controllers --> AIFactory
    Controllers --> Services
    Controllers --> Models
    
    Models --> MongoDB
    Models --> Firestore
    Services --> Redis
    AIFactory --> Gemini
    Services --> Spotify
    UI --> Cloudinary
```

---

## Core Architectural Principles

StudyAlone adheres to strict software engineering standards, fully documented in [SOLID Principles & Design Patterns Architecture Guide](./solid-and-design-patterns.md):

### 1. **SOLID Design Foundations**
- **Single Responsibility (SRP)**: Controllers handle request-response workflows; domain side-effects (leaderboard cache updates, task counters, firestore sync) are published to the `DomainEventBus`.
- **Open/Closed (OCP)**: Procedural audio sounds implement `SoundSynthesisStrategy` and register with `SoundStrategyRegistry`. Gamification badges are registered as declarative `BadgeRule` specifications.
- **Liskov Substitution (LSP)**: `LocalStorageAdapter` and `MemoryStorageAdapter` can be swapped interchangeably without altering caller contracts.
- **Interface Segregation (ISP)**: Granular, client-tailored service interfaces rather than monolithic API objects.
- **Dependency Inversion (DIP)**: High-level UI hooks (`useLocalStorage`) and services depend on abstractions (`IStorageAdapter`, `BaseAIProvider`) rather than vendor concretions.

### 2. **Real-Time Multiplayer Sockets**
- Low-latency Socket.IO gateway handles room join/leave events, live participant counters, timer state synchronizations, and room chat streaming.

### 3. **Procedural Web Audio Engine (Strategy Pattern)**
- Synthesizes zero-asset ambient soundscapes (rain, campfire, birds, brown noise, waves) directly in the browser via Web Audio API nodes, eliminating heavy audio downloads.

### 4. **Resilience & Circuit Breaking**
- Critical upstream dependencies (Gemini API, Redis) are protected with automated circuit breakers, shedding load when downstream services degrade.

### 5. **Hybrid Static Prerendering (SSG) & SEO Engine**
- Build-time prerender pipeline transforms client-side routes into search-crawlable static HTML files (`dist/<route>/index.html`) containing distinct OpenGraph metadata, JSON-LD Schema.org blocks, and semantic text content.

---

## Technology Stack

### Frontend
```
React 19             -> Reactive UI framework
TypeScript 5.9       -> Strict type safety & interfaces
Vite 7.2             -> High-performance HMR bundler
Tailwind CSS 4       -> Modern theme tokens & responsive utility styling
Framer Motion        -> GPU-accelerated micro-animations
Zustand 5.0          -> Decoupled modular state management
Lucide React         -> Clean SVG iconography
Web Audio API        -> Procedural ambient sound synthesis (Strategy pattern)
StorageAdapter       -> Cross-environment storage abstraction (Adapter pattern)
```

### Backend
```
Node.js 18+          -> Server runtime
Express 5.2          -> REST API framework
Socket.IO            -> Real-time WebSocket room gateway
MongoDB (Mongoose)   -> Document database & ODM
Firestore (Dual-Sync)-> Real-time secondary data store
Zod                  -> Strict request payload contract validation
DomainEventBus       -> Asynchronous Observer pattern pub-sub bus
Google Gemini 2.0    -> AI study advisor & RAG note processing
Circuit Breaker      -> In-process fault tolerance & timeout protection
```

---

## Directory Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/             # DB connection, level/frame config, and environment
│   ├── controllers/        # Route controllers (Auth, Room, Task, Note, Session, Leaderboard)
│   ├── events/             # DomainEventBus & event subscribers (Observer pattern)
│   │   ├── domainEventBus.js
│   │   └── subscribers/    # Event listeners (sessionSubscribers.js)
│   ├── infrastructure/     # Resilience, caching, observability, and Firestore repositories
│   │   ├── cache/          # CacheClient & RedisAdapter
│   │   ├── firestore/      # Firestore repositories
│   │   ├── observability/  # Event loop monitors & logging
│   │   └── resilience/     # Circuit breaker implementations
│   ├── middleware/         # Auth, Zod validation, error handling, rate limiting
│   ├── models/             # Mongoose schemas (User, FocusRoom, Note, Task, Session, WorkLog)
│   ├── routes/             # RESTful API route definitions
│   ├── services/           # Domain business services
│   │   ├── ai/             # AI assistants, RAG vector search, and Provider Factory
│   │   │   └── providers/  # BaseAIProvider, GeminiProvider, MockAIProvider, AIProviderFactory
│   │   ├── badges/         # BadgeRule and BadgeRuleRegistry (Specification pattern)
│   │   ├── badgeService.js # Gamification badge catalog & evaluation
│   │   ├── leaderboardService.js
│   │   ├── llmService.js   # LLM service facade
│   │   └── xpService.js    # Level calculation & XP anti-abuse logic
│   ├── sockets/            # Socket.IO room socket gateway & timer engines
│   ├── validation/         # Zod payload validation rules
│   ├── app.js              # Express app initialization
│   └── server.js           # Server bootstrap & socket mounting
└── tests/                  # Automated test suites (Jest / Supertest)
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/         # Core UI & Modals (FocusRoomsModal, UserProfileModal, TimerModal)
│   ├── context/            # AuthContext, ThemeContext
│   ├── hooks/              # Custom hooks (useLocalStorage, useEntitlement)
│   ├── services/           # API clients & Storage Adapters
│   │   ├── api.ts          # Axios client with StorageAdapter interceptors
│   │   ├── storage/        # IStorageAdapter, LocalStorageAdapter, MemoryStorageAdapter
│   │   └── socket.ts       # Socket.IO client singleton
│   ├── store/              # Zustand stores (useTimerStore, useSoundStore, useRoomStore)
│   ├── utils/              # Helper utilities & Audio Strategy Engine
│   │   ├── audioStrategies/# SoundSynthesisStrategy, SoundStrategyRegistry, soundStrategies
│   │   ├── audioSynthesizer.ts # AudioEngine master context coordinator
│   │   ├── levelUtils.ts   # Level badges & rank tier formulas
│   │   └── seoAnalytics.ts # Search discovery conversion telemetry
│   ├── pages/              # Application views & SEO public landing pages
│   ├── App.tsx             # Root layout & route configuration
│   └── main.tsx            # React 19 entrypoint
├── scripts/                # Build-time SSG static page generator (generate-static-pages.mjs)
└── vite.config.ts          # Vite build & chunking configuration
```

---

**Last Updated:** October 2026  
**Architecture Guide:** [SOLID Principles & Design Patterns](./solid-and-design-patterns.md)
