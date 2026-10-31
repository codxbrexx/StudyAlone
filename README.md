# StudyAlone

<div align="center">
  <img src="./frontend/public/icon.png" alt="StudyAlone Logo" width="120" />
  <h2>StudyAlone — AI-Powered Ambient Productivity & Real-Time Focus Room Ecosystem</h2>
  <p><i>The intelligent digital workspace engineered for cognitive flow states, real-time study collaboration, and RAG-driven knowledge management.</i></p>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/status-production_ready-emerald?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/architecture-SOLID_Design_Patterns-6E36E4?style=flat-square" alt="SOLID Architecture" />
  <img src="https://img.shields.io/badge/qa_suite-automated_passing-6E36E4?style=flat-square" alt="QA Suite" />
  <img src="https://img.shields.io/badge/extension-Manifest_V3-brightgreen?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/frontend-React_19-61DAFB?logo=react&logoColor=black&style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/backend-Node.js_Express-339933?logo=nodedotjs&logoColor=white&style=flat-square" alt="Node.js" />
  <img src="https://img.shields.io/badge/database-MongoDB-47A248?logo=mongodb&logoColor=white&style=flat-square" alt="MongoDB" />
  <img src="https://img.shields.io/badge/realtime-Socket.IO-010101?logo=socketdotio&logoColor=white&style=flat-square" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/ai-Google_Gemini-8E75B2?logo=google&logoColor=white&style=flat-square" alt="Gemini AI" />
</p>

---

## Executive Summary

StudyAlone is an enterprise-grade productivity platform engineered to reduce context switching, eliminate visual clutter, and maximize deep work output. By unifying real-time multiplayer focus rooms, procedural audio synthesis, context-aware AI note retrieval, structured time analytics, and a companion Chrome extension into a single cohesive interface, StudyAlone delivers a high-performance workspace for students, researchers, and technical professionals.

---

## 🏗️ Software Engineering Architecture & SOLID Design Patterns

StudyAlone is built upon strict object-oriented and functional architecture principles. For a deep-dive, see the [SOLID Principles & Design Patterns Architecture Standard](./docs/architecture/solid-and-design-patterns.md).

- **Single Responsibility Principle (SRP)**:
  - `AudioEngine` solely manages audio context lifecycle and master routing, while procedural audio synthesis algorithms are isolated into dedicated strategy classes (`RainStrategy`, `WhiteNoiseStrategy`).
  - `sessionController` handles request lifecycle, delegating secondary side-effects (leaderboard cache updates, task counters, Firestore dual-sync) to the `DomainEventBus`.
  - `storageAdapter` encapsulates serialization and quota resilience, keeping UI hooks (`useLocalStorage`) cleanly focused on state.
- **Open/Closed Principle (OCP)**:
  - **Audio Engine (Strategy Pattern)**: New ambient soundscapes register with `SoundStrategyRegistry` without altering `AudioEngine`.
  - **Gamification Engine (Specification Pattern)**: New badges register with `BadgeRuleRegistry` as declarative predicates without touching evaluation loops.
  - **AI Intelligence Engine (Provider Strategy & Factory)**: Pluggable AI engines (`GeminiProvider`, `MockAIProvider`, Claude/OpenAI) can be swapped via `aiProviderFactory`.
- **Liskov Substitution Principle (LSP)**:
  - `LocalStorageAdapter` and `MemoryStorageAdapter` both implement `IStorageAdapter` and can substitute each other across browser, SSR, and test environments.
- **Interface Segregation Principle (ISP)**:
  - Granular, client-tailored service interfaces (`authApi`, `tagService`, `timerPresetService`) eliminate bloated monolithic client APIs.
- **Dependency Inversion Principle (DIP)**:
  - High-level hooks (`useLocalStorage`) depend on `IStorageAdapter` abstraction rather than global `window.localStorage`.
  - Backend LLM services depend on `BaseAIProvider` contracts rather than third-party SDK concretions.

---

## Core Feature Suites

### 1. Multiplayer Focus Rooms (Real-Time Engine)
- **Collaborative Study Spaces**: Instant creation and discovery of public and private focus rooms powered by low-latency Socket.IO WebSockets.
- **Session Handles & Invites**: Automated handle generation (`study-nest-*`) for frictionless team collaboration.
- **Active Session Dock**: Floating utility dock providing live member counts, participant status, and persistent room controls without breaking interface state.
- **In-Room Messaging**: Room-bounded real-time text chat optimized for minimal cognitive overhead.

### 2. Ambient Studio & Focus Canvas
- **HD Background Environments**: Curated ambient scenes (Lofi Cafe, Rainy Window, Cyberpunk Studio, Autumn Forest) with persistent user preference storage.
- **Procedural Web Audio Engine**: Browser-native Web Audio API synthesizer generating zero-latency ambient soundscapes (Rain, Birds, Campfire, Brown Noise, Mechanical Keyboard) without external audio asset downloads.
- **Distraction-Free Zen Mode (`Shortcut: M`)**: Single-key interface collapse hiding UI chrome to facilitate deep concentration.
- **Visual Fine-Tuning**: Real-time canvas controls for background blur, opacity, and particle weather overlays (Rain, Snow, Fog).

### 3. Intelligence Engine & RAG Notes Workspace
- **RAG Document Indexing**: Vector-matched PDF document processing allowing instant question answering against uploaded course materials and research papers.
- **Gemini 2.0 AI Coach**: Context-aware artificial intelligence assistant delivering study schedule recommendations, topic breakdowns, and adaptive productivity insights.
- **Automated Revision Planner**: Algorithmic schedule generator crafting weekly study timetables tailored to target exam dates and workload capacity.

### 4. Precision Time & Attendance Analytics
- **Dual-Mode Time Engine**: Seamless switching between configurable Pomodoro focus intervals and millisecond-accurate Stopwatch tracking.
- **Work Log Ecosystem**: Comprehensive daily attendance tracking recording clock-in/out timestamps, break durations, and professional logs.
- **Activity & Review Suite**: Calendar heatmaps, session velocity metrics, and editable daily work timelines.

### 5. Task Engineering & Media Controls
- **Kanban Task Board**: Multi-column workflow board featuring drag-and-drop prioritization, custom tags, and deadline tracking.
- **Embedded Spotify Integration**: Built-in OAuth music controller streaming focus playlists directly within the workspace.

### 6. Gamification & Peer Social Network
- **Dynamic Leaderboards**: Global and peer rankings calculated across Daily, Weekly, and Monthly cycles with trend velocity indicators.
- **Micro-Gifting Protocol**: Peer recognition system supporting virtual micro-gifts (coffee, pizza, rocket) tied to user XP points.
- **User Profiles**: Detailed performance cards showing streak stats, total focused hours, and activity logs.

### 7. StudyAlone Chrome Extension Companion (Manifest V3)
- **Browser Companion**: Quick-access popup and side panel for distraction-free focus while reading research papers or articles.
- **Live Tab Badge**: Real-time Pomodoro timer countdown directly displayed in the Chrome extension badge.
- **Task Synchronization**: Quick task checklist synced with the StudyAlone cloud backend.
- **Zero Remote Code**: 100% compliant with Chrome Web Store Manifest V3 security requirements (`script-src 'self'`).

---

## Technical Stack Architecture

| Layer | Technologies | Key Capabilities |
|---|---|---|
| **Frontend Framework** | React 19.0, TypeScript 5.9, Vite 7.2 | Component architecture, strict type enforcement, optimized HMR bundle |
| **User Interface** | Tailwind CSS 4.1, Framer Motion, Lucide Icons | Responsive design system, GPU-accelerated micro-animations, clean vector iconography |
| **State Engine** | Zustand 5.0 | Decoupled modular stores for timer, audio synthesis, rooms, notes, and leaderboard |
| **Real-Time Gateway** | Socket.IO WebSockets | Event-driven WebSocket client-server room architecture |
| **Backend API** | Node.js 18+, Express 5.2, Mongoose 9.0 | RESTful service architecture, ODM data persistence |
| **Event Architecture** | DomainEventBus (Observer Pattern) | Decoupled side-effects (XP awarding, task counter increments, cache flushes) |
| **Security & Auth** | OWASP Headers, JWT, Timing-Safe HMAC, HttpOnly | Helmet-grade headers, constant-time webhook signatures, CORS whitelisting |
| **AI Subsystem** | Google Gemini 2.0 Flash API, Provider Factory | Natural language understanding, document parsing, RAG embeddings |
| **Chrome Extension** | Manifest V3, Webpack / Vanilla JS | Service worker, side panel, popup, chrome.storage API |
| **QA Automation** | Custom QA Runner, Jest, Vitest, Supertest | Full-stack automated security scanning, secrets auditing, unit/integration testing |

---

## System Repository Overview

```
Study_Alone/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection & server environment
│   │   ├── controllers/     # Express route handlers (Auth, Rooms, Tasks, Notes, XP, Payments)
│   │   ├── events/          # DomainEventBus & event subscribers (Observer pattern)
│   │   ├── infrastructure/  # Resilience (Circuit Breaker), Caching (Redis), and Observability
│   │   ├── middleware/      # JWT verification, Zod input validation, error handling, security
│   │   ├── models/          # Mongoose schemas (User, FocusRoom, Note, Task, Session)
│   │   ├── routes/          # RESTful API route definitions
│   │   ├── services/        # External integrations, AI Provider Factory, Badge Specifications
│   │   ├── validation/      # Zod validation schema contracts
│   │   ├── app.js           # Express application & OWASP security headers
│   │   └── server.js        # Server boot & Socket.IO gateway setup
│   └── tests/               # Backend test suites (Jest / Supertest / Security)
├── frontend/
│   ├── src/
│   │   ├── components/      # Modular React components & workspace dialogs
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── services/        # Axios API client, StorageAdapters & Socket.IO manager
│   │   ├── store/           # Global Zustand application stores
│   │   ├── utils/           # Procedural Web Audio Strategy Engine & utility functions
│   │   ├── pages/           # Application views & prerendered SEO landing pages
│   │   ├── App.tsx          # Master routing & layout container
│   │   └── main.tsx         # React DOM hydration entry point
│   ├── scripts/             # Build-time SSG static page generator
│   └── vite.config.ts       # Vite compilation & build pipeline
├── extension/               # Chrome Extension (Manifest V3 popup, sidepanel, service worker)
├── qa/                      # Automated Pre-Production QA & Security Runner Suite
│   ├── qa-runner.js         # Master CLI orchestrator
│   ├── checks/              # Modular checkers (security, typecheck, tests, design, build)
│   └── utils/               # Formatter and terminal logging utilities
└── docs/                    # Complete engineering & architectural documentation
    ├── architecture/        # System overview, database schema, SOLID & Design Patterns
    └── guides/              # Setup, workflow, testing, and deployment
```

---


---

## Quick Start & Local Setup

### Prerequisites
- Node.js version 18.0 or higher
- npm or yarn package manager
- MongoDB database instance (Local or MongoDB Atlas)

### 1. Repository Initialization
```bash
git clone https://github.com/codxbrexx/FocusMaster.git
cd FocusMaster/Deep_Study
```

### 2. Backend Service Setup
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/DeepStudy
JWT_SECRET=your_production_jwt_secret_key
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_google_gemini_api_key
DEFAULT_LLM_MODEL=gemini-2.0-flash
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

Install backend dependencies and launch development server:
```bash
cd backend
npm install
npm run dev
```

### 3. Frontend Client Setup
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Install frontend dependencies and launch Vite development client:
```bash
cd frontend
npm install
npm run dev
```

The application will be accessible at `http://localhost:5173`.

---

## Quality Assurance & Pre-Production Verification

DeepStudy includes an automated, full-spectrum Pre-Production QA & Security verification engine. Run all checks with a single command from the project root:

```bash
# Execute complete pre-production verification suite
npm run qa

# Or execute specific phases:
npm run qa:security    # Security & secrets leakage scanner
npm run qa:tests       # Automated test suites (Jest + Vitest)
npm run qa:build       # TypeScript compilation & production build
```

### Automated Checks Covered:
- **Security & Secrets Scanner**: Scans git history, source files for API keys/tokens, tests Express OWASP headers, CORS origin restrictions, and Extension MV3 CSP.
- **Type Safety & Syntax Integrity**: Strict `tsc -b` compilation, Chrome extension `node -c` verification, JSON config parsing.
- **Automated Test Suites**:
  - **Backend Jest**: 8 suites / 56 tests (including `security.test.js`).
  - **Frontend Vitest**: 13 test files / 38 unit and component tests.
- **Design & Iconography Integrity**: Asserts 0 raw unicode emojis in landing page components and validates `ModernHero.tsx` layout.
- **Production Bundle Verification**: Verifies `frontend/dist` generation, asset chunk sizes, and minification.

---

## Enterprise Documentation

For detailed architectural schematics, database entity-relationship models, security audits, and QA manuals, refer to:
- [QA Manual & Architecture](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/QA.md)
- [Pre-Production QA Certification Report](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/PRE_PRODUCTION_QA_REPORT.md)
- [Comprehensive Security Audit & Remediation Report](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/SECURITY_AUDIT_REPORT.md)
- [Chrome Web Store Extension Guide](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/extension/EXTENSION_GUIDE.md)
- [System Architecture Specification](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/docs/architecture/system-overview.md)
- [Database Entity Schemas](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/docs/architecture/database-schema.md)
- [API Reference Manual](https://github.com/codxbrexx/Deep_Study/blob/feature/badges-shelf-and-dynamic-profile-frames/docs/api/README.md)

---

<div align="center">
  <p><b>DeepStudy Inc.</b> &mdash; Engineered for Peak Cognitive Performance</p>
  <p><i>Released under the MIT License.</i></p>
</div>
