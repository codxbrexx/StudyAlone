# StudyAlone

<div align="center">
  <img src="./frontend/public/icon.png" alt="StudyAlone Logo" width="120" />
  <h2>StudyAlone Inc. — AI-Powered Ambient Productivity Platform</h2>
  <p><i>The intelligent digital workspace engineered for cognitive flow states, real-time study collaboration, and RAG-driven knowledge management.</i></p>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/status-production_ready-emerald?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/frontend-React_19-61DAFB?logo=react&logoColor=black&style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/backend-Node.js_Express-339933?logo=nodedotjs&logoColor=white&style=flat-square" alt="Node.js" />
  <img src="https://img.shields.io/badge/database-MongoDB-47A248?logo=mongodb&logoColor=white&style=flat-square" alt="MongoDB" />
  <img src="https://img.shields.io/badge/realtime-Socket.IO-010101?logo=socketdotio&logoColor=white&style=flat-square" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/ai-Google_Gemini-8E75B2?logo=google&logoColor=white&style=flat-square" alt="Gemini AI" />
</p>

---

## Executive Summary

StudyAlone is an enterprise-grade productivity platform engineered to reduce context switching, eliminate visual clutter, and maximize deep work output. By unifying real-time multiplayer focus rooms, procedural audio synthesis, context-aware AI note retrieval, and structured time analytics into a single cohesive interface, StudyAlone delivers a high-performance workspace for students, researchers, and technical professionals.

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

---

## Technical Stack Architecture

| Layer | Technologies | Key Capabilities |
|---|---|---|
| **Frontend Framework** | React 19.0, TypeScript 5.9, Vite 7.2 | Component architecture, strict type enforcement, optimized HMR bundle |
| **User Interface** | Tailwind CSS 4.1, Framer Motion, Shadcn UI | Responsive design system, GPU-accelerated micro-animations |
| **State Engine** | Zustand 5.0 | Decoupled modular stores for timer, audio synthesis, rooms, notes, and leaderboard |
| **Real-Time Gateway** | Socket.IO WebSockets | Event-driven WebSocket client-server room architecture |
| **Backend API** | Node.js 18+, Express 5.2, Mongoose 9.0 | RESTful service architecture, ODM data persistence |
| **Data Validation** | Zod | Runtime schema validation for API payloads and user inputs |
| **AI Subsystem** | Google Gemini 2.0 Flash API, PDF.js | Natural language understanding, document parsing, RAG embeddings |
| **Security & Auth** | JWT, bcryptjs, HttpOnly Cookies | Secure token authentication, password hashing, RBAC permissions |

---

## System Repository Overview

```
Deep_Study/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection & server environment
│   │   ├── controllers/     # Express route handlers (Auth, Rooms, Tasks, Notes, XP)
│   │   ├── middleware/      # JWT verification, Zod input validation, error handling
│   │   ├── models/          # Mongoose schemas (User, FocusRoom, Note, Task, Session)
│   │   ├── routes/          # RESTful API route definitions
│   │   ├── services/        # External integrations (Gemini AI RAG, Spotify Web API)
│   │   ├── validation/      # Zod validation schema contracts
│   │   ├── app.js           # Express application configuration
│   │   └── server.js        # Server boot & Socket.IO gateway setup
│   └── tests/               # Backend test suites (Supertest / Vitest)
├── frontend/
│   ├── src/
│   │   ├── components/      # Modular React components & workspace dialogs
│   │   ├── context/         # AuthContext provider
│   │   ├── services/        # Axios API client & Socket.IO connection manager
│   │   ├── store/           # Global Zustand application stores
│   │   ├── utils/           # Web Audio procedural synthesizer & utility functions
│   │   ├── App.tsx          # Master routing & layout container
│   │   └── main.tsx         # React DOM hydration entry point
│   └── vite.config.ts       # Vite compilation & build pipeline
└── docs/                    # Complete engineering & architectural documentation
```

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
MONGO_URI=mongodb://127.0.0.1:27017/StudyAlone
JWT_SECRET=your_production_jwt_secret_key
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_google_gemini_api_key
DEFAULT_LLM_MODEL=gemini-2.0-flash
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

## Quality Assurance & Verification

### Build Verification
Execute TypeScript compilation and production bundle build:
```bash
cd frontend
npm run build
```

### Automated Backend Tests
Run server-side unit and endpoint integration test suites:
```bash
cd backend
npm test
```

---

## Enterprise Documentation

For detailed architectural schematics, database entity-relationship models, and API specifications, refer to the [`docs/`](./docs) directory:
- [System Architecture Specification](./docs/architecture/system-overview.md)
- [Database Entity Schemas](./docs/architecture/database-schema.md)
- [API Reference Manual](./docs/api/README.md)
- [Testing & Quality Assurance Guide](./docs/guides/testing.md)

---

<div align="center">
  <p><b>StudyAlone Inc.</b> &mdash; Engineered for Peak Cognitive Performance</p>
  <p><i>Released under the MIT License.</i></p>
</div>
