# StudyAlone Backend API

Node.js / Express 5 API for StudyAlone: authentication, tasks, sessions, focus rooms (Socket.IO), gamification, AI features (Gemini), subscriptions (Razorpay) and integrations (Spotify, Google).

## Stack

- **Runtime**: Node.js, Express 5
- **Database**: MongoDB via Mongoose 9 (in-memory fallback in development)
- **Auth**: JWT, sent as an HttpOnly `jwt` cookie and returned as `token` in the response body (the frontend also sends it as a `Bearer` header); Google OAuth 2.0; guest accounts
- **Validation**: Zod (`src/validation`), input sanitising (`xss`)
- **Realtime**: Socket.IO (optional Redis adapter)
- **Tests**: Jest + Supertest + mongodb-memory-server

## Layout

```
src/
  app.js            Express app (middleware, routes, health probes)
  server.js         Process entry: env validation, DB, HTTP + sockets
  config/           env schema, db connection, XP / level / entitlement config
  routes/           Route definitions (mounted under /api/*)
  controllers/      Request handlers
  middleware/       auth, rate limits, validation, sanitising, errors
  models/           Mongoose models
  services/         Business logic (ai, analytics, xp, badges, ...)
  sockets/          Socket.IO server and presence
  infrastructure/   cache (Redis / in-memory), circuit breaker, observability
  admin/            Admin routes, controllers, middleware
  scripts/          Cleanup job, admin creation, seeding
tests/              Jest suites
```

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # nodemon, http://localhost:5000
npm test
```

Required: `MONGO_URI`, `JWT_SECRET` (16+ chars, 32+ in production). In production set `FRONTEND_URL` or `FRONTEND_URLS` (comma separated, trailing slashes are ignored). See `.env.example` for the optional Google, Spotify, SMTP, Gemini and Redis settings.

### Database in development

If `MONGO_URI` is unreachable (for example your IP is not on the Atlas allow-list) and `NODE_ENV=development`, the server falls back to an in-memory MongoDB. Data is lost on restart. Fix the Atlas network access to use the real database.

Wire compression uses `zstd` / `snappy` only when `@mongodb-js/zstd` / `snappy` are installed, otherwise `zlib`. Requesting an uninstalled compressor makes every query fail with `MongoMissingDependencyError`.

## API overview

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | `register`, `login`, `guest`, `google`, `logout`, `profile` (GET/PUT/DELETE), `profile/stats`, `otp/*` |
| `/api/tasks`, `/api/sessions`, `/api/clock` | Tasks, focus sessions, work logs |
| `/api/notes`, `/api/tags`, `/api/presets` | Notes, tags, timer presets |
| `/api/rooms`, `/api/chat` | Focus rooms and chat |
| `/api/xp`, `/api/leaderboard`, `/api/study-profile` | Gamification and profile |
| `/api/analytics`, `/api/ai`, `/api/llm` | Analytics and AI |
| `/api/subscription`, `/api/payments` | Plans and Razorpay |
| `/api/spotify`, `/api/feedback`, `/api/gdpr`, `/api/cron` | Integrations and housekeeping |
| `/api/admin` | Admin only (stats, users, audit, health, feedback) |
| `/health`, `/health/ready` | Liveness and readiness probes |

Full endpoint documentation: [../docs/api/README.md](../docs/api/README.md).

## Tests

`npm test` runs every suite in `tests/` serially against an in-memory MongoDB (auth, tasks, sessions, rooms, chat, XP, badges, leaderboard, subscriptions, Razorpay, admin, security, AI).
