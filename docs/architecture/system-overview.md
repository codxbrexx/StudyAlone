# System Architecture Overview

StudyAlone is an AI-powered ambient productivity platform and real-time focus room ecosystem engineered for deep work, study collaboration, and intelligent learning management.

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer - React 19 + TypeScript"
        UI[UI Components<br/>Tailwind CSS + Framer Motion]
        Canvas[Ambient Focus Canvas<br/>Web Audio Synthesizer + Particle Overlay]
        State[State Management<br/>Zustand Stores]
        SocketClient[Socket.IO Client<br/>Real-Time Rooms & Messaging]
        Auth[Auth Context]
    end
    
    subgraph "Backend - Node.js + Express"
        API[REST API Router]
        SocketServer[Socket.IO Gateway<br/>Multiplayer Focus Rooms]
        Middleware[Middleware<br/>Auth, Zod Validation, Rate Limiter, 404]
        Controllers[Route Controllers]
        Services[Services<br/>Gemini AI RAG, Spotify Engine]
        Models[Mongoose Schemas]
    end
    
    subgraph "Data & External Infrastructure"
        MongoDB[(MongoDB Atlas)]
        Gemini[Google Gemini 2.0 AI]
        Spotify[Spotify Web API]
    end
    
    UI --> Canvas
    UI --> State
    State --> Auth
    Auth --> API
    State --> SocketClient
    SocketClient <--> SocketServer
    
    API --> Middleware
    Middleware --> Controllers
    Controllers --> Services
    Services --> Models
    
    Models --> MongoDB
    Services --> Gemini
    Services --> Spotify
```

---

## Architecture Principles

### 1. **Separation of Concerns**
- Frontend manages reactive UI state, Web Audio synthesis, particle effects, and client-side room sockets.
- Backend manages authentication, data validation via Zod, persistent room states, and Gemini RAG embeddings.

### 2. **Real-Time Multiplayer Sockets**
- Socket.IO gateway handles room join/leave events, live participant counters, and room chat streaming with low latency.

### 3. **Procedural Web Audio Engine**
- Synthesizes ambient noise (rain, campfire, birds, brown noise) using Web Audio API nodes directly in the browser to eliminate static audio asset fetching.

### 4. **Strict Security & Validation**
- Zod schema validation enforces string length limits (`maxlength 160` bios, `.max(50)` arrays).
- HttpOnly cookie authentication and role-based access control (RBAC).

---

## Technology Stack

### Frontend
```
React 19             -> Reactive UI framework
TypeScript           -> Strict type safety
Vite                 -> Fast development & build bundle
Tailwind CSS 4       -> Utility styling & theme tokens
Framer Motion        -> UI micro-animations
Zustand              -> Modular global state management
Lucide React         -> Visual icons
Sonner               -> Toast notification system
Web Audio API        -> Procedural ambient sound synthesis
```

### Backend
```
Node.js 18+          -> Server runtime
Express              -> REST API framework
Socket.IO            -> Real-time WebSocket room gateway
MongoDB (Mongoose)   -> Document database & ODM
Zod                  -> Strict request payload validation
Google Gemini 2.0    -> AI study advisor & RAG note processing
bcryptjs & JWT       -> Authentication & password hashing
```

---

## Directory Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/             # DB connection & environment
│   ├── controllers/        # Route controllers (Auth, Room, Task, Note, Session, Leaderboard)
│   ├── middleware/         # Auth, Zod validation, error handling, rate limiting
│   ├── models/             # Mongoose schemas (User, FocusRoom, Note, Task, Session, WorkLog, etc.)
│   ├── routes/             # API endpoint definitions
│   ├── services/           # External service integration (Gemini RAG, Spotify)
│   ├── validation/         # Zod payload validation rules
│   ├── app.js              # Express app config
│   └── server.js           # Server initialization & Socket.IO gateway
└── tests/                  # Backend test runner (Vitest / Supertest)
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/         # Core UI & Modals (TimerModal, FocusRoomsModal, UserProfileModal, etc.)
│   ├── context/            # AuthContext
│   ├── services/           # API client & Socket.IO client
│   ├── store/              # Zustand stores (timer, sound, history, task, rooms, leaderboard)
│   ├── utils/              # AudioSynthesizer & helpers
│   ├── App.tsx             # Main routing & application layout
│   └── main.tsx            # React root mount point
└── vite.config.ts          # Vite build config
```

---

**Last Updated:** August 2026
