# API Reference

Complete API endpoint documentation for the StudyAlone platform.

**Base URL:** `http://localhost:5000/api`

---

## Endpoint Modules

### 1. Authentication (`/api/auth`)
- `POST /api/auth/register`: Register user account
- `POST /api/auth/login`: Authenticate user & return JWT token
- `POST /api/auth/google`: Authenticate via Google OAuth credential
- `GET /api/auth/me`: Get current user profile data
- `PUT /api/auth/profile`: Update user profile (name, bio, avatar, country)

### 2. Real-Time Focus Rooms (`/api/rooms`)
- `GET /api/rooms`: List active focus rooms
- `POST /api/rooms`: Create a new focus room
- `GET /api/rooms/:id`: Get focus room details & active participants
- `POST /api/rooms/:id/join`: Join a focus room
- `POST /api/rooms/:id/leave`: Leave a focus room

### 3. Pomodoro Sessions & Stopwatch (`/api/sessions`)
- `GET /api/sessions`: List user focus sessions
- `POST /api/sessions`: Record a completed focus/stopwatch session
- `GET /api/sessions/stats`: Get aggregated productivity session stats
- `DELETE /api/sessions/:id`: Delete a session entry

### 4. Kanban Task Manager (`/api/tasks`)
- `GET /api/tasks`: List user tasks
- `POST /api/tasks`: Create a task
- `PUT /api/tasks/:id`: Update task title, status, priority, or tags
- `DELETE /api/tasks/:id`: Delete a task

### 5. Clock In / Out Work Logs (`/api/clock` & `/api/worklogs`)
- `POST /api/clock/start`: Clock in user for the day
- `POST /api/clock/stop`: Clock out user with break duration & notes
- `GET /api/clock/logs`: Retrieve historical clock-in entries

### 6. Leaderboard & Micro-Gifting (`/api/leaderboard`)
- `GET /api/leaderboard`: Fetch rankings (QueryParams: `scope=global|friends`, `timeframe=daily|weekly|monthly`)
- `POST /api/leaderboard/gift`: Send micro-gift payload (coffee, pizza, rocket) to another user

### 7. RAG Notes & Gemini AI Assistant (`/api/notes`, `/api/ai`)
- `GET /api/notes`: Retrieve user study notes
- `POST /api/notes`: Save a new markdown note
- `POST /api/notes/upload`: Upload PDF document for RAG indexing
- `POST /api/ai/ask`: Query Gemini AI RAG assistant with context retrieval
- `POST /api/ai/plan`: Auto-generate weekly study revision schedule

---

## Response Status Codes
- `200 OK`: Request succeeded
- `201 Created`: Resource successfully created
- `400 Bad Request`: Validation failure (Zod/Mongoose)
- `401 Unauthorized`: Missing or invalid JWT auth token
- `403 Forbidden`: Insufficient role permissions
- `404 Not Found`: Target resource does not exist
- `500 Server Error`: Internal server exception

---

**Last Updated:** August 2026
