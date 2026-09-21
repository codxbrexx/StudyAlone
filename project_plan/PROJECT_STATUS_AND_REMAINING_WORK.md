# StudyAlone — Project Status & What's Left

**Date:** 2026-09-21
**Purpose:** A whole-project view of what remains, including things no other doc covers.

This is deliberately **not** a re-listing of [TODO.md](TODO.md). That file holds the
task-level backlog from the three feature reviews. This one answers a different question:
*if the goal is to ship this, what is actually still in the way?*

Everything below was checked against the tree today. Claims are labelled **Measured**
(I ran it, output quoted), **Verified in source** (read, line cited), or **Judgement**.

---

## 1. Headline

The product is further along than the backlog suggests: **25 of 33 planned features are
built**, CI runs on every push, there are 34 test files, and the security/QA groundwork is
real. The gaps are not mostly missing features.

The four things genuinely in the way, none of which appear in any existing doc:

1. **Real-time does not exist on the Vercel deployment path.** Focus rooms, presence,
   chat and the room timer all depend on Socket.IO, which is never initialised in the
   serverless entry point (§3.1). It fails silently.
2. **`npm run lint` fails with 73 errors, and CI never runs it** — including 4
   Rules-of-Hooks violations and 7 more impure-render/setState-in-effect errors, i.e. the
   exact bug classes that were previously hunted by hand with Playwright (§3.2).
3. **No error monitoring of any kind** — no Sentry, no Datadog, nothing. In production a
   crash is invisible unless a user reports it (§3.4).
4. **17 environment variables are used in code but absent from `.env.example`**, including
   every Redis variable the scalability work depends on (§3.3).

**Judgement:** items 1-3 are what separate "works on my machine" from "operable in
production". I would do them before any remaining feature work.

---

## 2. Where the build plan stands

**Measured** from `blueprint/build-plan.md`: **25 done / 8 open.**

Two of the eight are explicitly deferred in the plan text itself — #29 AI Voice Coach
(*"we will add them in future later not now"*) and #30 Collaborative Whiteboard
(*"also in the future"*). So the real remaining set is six:

| # | Feature | Judgement on priority |
|---|---|---|
| 26 | Native Push Notifications & Dynamic Island | **High** — Capacitor packaging (#25) already shipped; push is what makes it worth installing. Streak reminders are the retention hook. |
| 27 | Calendar Two-Way Sync (Google/Outlook/iCal) | **Medium-high** — high value, self-contained, no dependency on the unfinished work. |
| 28 | Spaced Repetition (SM-2 / FSRS) | **Medium** — a genuinely new subsystem; largest of the six. |
| 31 | Campus & Institutional Portals (SSO/SAML) | **Low now** — a sales-led feature. Needs #32-grade reliability first. |
| 32 | Global Edge Infra (K8s / Terraform) | **Blocked by reality** — see §3.1 and OT-3/OT-4 in TODO.md. Multi-region is premature while single-region real-time isn't deployed. |
| 33 | Desktop Apps (Tauri) + Distraction Blocker | **Low** — another platform to maintain. |

**Judgement:** #26 and #27 are the two worth doing next. #32 should not start until §3.1
is resolved — there is no point engineering multi-region Kubernetes for a socket layer
that isn't deployed at all.

---

## 3. Production-readiness gaps (not covered anywhere else)

### 3.1 Socket.IO is absent from the Vercel deployment path — **Critical**

**Verified in source.** `api/index.js` is the Vercel entry point. In full:

```js
const app = require('../backend/src/app');
const connectDB = require('../backend/src/config/db');
connectDB().catch((err) => { /* … */ });
module.exports = app;
```

It exports the Express app and **never calls `initSocketServer`**. That call exists only
in `backend/src/server.js:22`, the long-running Node server.

`vercel.json` compounds it: the only routes are `/api/(.*)` → `api/index.js` and
`/(.*)` → the static frontend. **There is no `/socket.io/` route**, and `@vercel/node`
is serverless — it cannot hold the persistent connections Socket.IO needs anyway.

So on a Vercel deploy: REST works, and **focus rooms, presence, room chat, the room
timer and live leaderboard updates do not exist.**

**It can be made to work** — `docs/guides/deployment.md:9` recommends Render "with
WebSocket support" for the backend, so a split deployment is the intended architecture,
and the client already supports it via `VITE_SOCKET_URL`
(`frontend/src/services/socket.ts:4`).

**The problem is that it fails silently.** `VITE_SOCKET_URL` is **not in
`frontend/.env.example`** (only `VITE_API_URL` is). If it is unset, the client falls back
to `VITE_API_URL` minus `/api` — the Vercel domain — and every socket connection fails
with no user-visible error. The app looks fine; half the product is just inert.

**Fix.** (a) Add `VITE_SOCKET_URL` to `frontend/.env.example` with a comment explaining it
must point at a long-running host, not Vercel. (b) Make the client surface a visible
"realtime unavailable" state instead of failing quietly. (c) State the split explicitly in
`docs/guides/deployment.md` next to the `vercel.json` instructions, which currently read
as though the whole backend goes to Vercel (it references `your-api.vercel.app` at
lines 72 and 80).

### 3.2 Lint fails, and CI does not run it — **High**

**Measured** — `npm run lint --prefix frontend`:

```
✖ 92 problems (73 errors, 19 warnings)
```

**Measured** — breakdown by rule:

| Rule | Count |
|---|---:|
| `@typescript-eslint/no-unused-vars` | 29 |
| `no-empty` | 27 |
| `react-hooks/exhaustive-deps` | 19 |
| `react-hooks/set-state-in-effect` | **5** |
| `react-hooks/rules-of-hooks` | **4** |
| `prefer-const` | 3 |
| `react-refresh/only-export-components` | 2 |
| `react-hooks/purity` | **2** |
| `react-hooks/immutability` | **1** |

**Verified in source** — `.github/workflows/ci.yml` has three jobs (Backend Test Suite,
Frontend Build & Type Check, Playwright E2E). **There is no lint job**, so none of this
blocks a merge. `AGENTS.md` lists lint as a project command, but it has never passed.

The bolded rows matter most, because they are the **same bug classes that were previously
found by hand** with Playwright reproductions (BUG-01 render-phase setState, BUG-02
Rules-of-Hooks — see `UI_UX_AUDIT_AND_FIXES.md`). The linter already knows about twelve
more instances:

```
react-hooks/rules-of-hooks    CalendarView.tsx:42   useQueryClient called conditionally
react-hooks/rules-of-hooks    CalendarView.tsx:100  useMutation called conditionally
react-hooks/rules-of-hooks    CalendarView.tsx:117  useMutation called conditionally
react-hooks/rules-of-hooks    CalendarView.tsx:134  useMutation called conditionally
react-hooks/set-state-in-effect  CalendarEventDialog.tsx:43
react-hooks/set-state-in-effect  EditProfileModal.tsx:46
react-hooks/set-state-in-effect  DownloadSection.tsx:68
react-hooks/set-state-in-effect  InstallAppPrompt.tsx:45
react-hooks/set-state-in-effect  RoomChatPanel.tsx:91
react-hooks/purity            Profile.tsx:196                 Date.now() during render
react-hooks/purity            FloatingParticipantsList.tsx:55  Date.now() during render
react-hooks/immutability      NotesModal.tsx:105
```

`CalendarView.tsx:41-45` is the clearest hazard — **Verified in source**:

```tsx
let queryClient: any = null;
try {
  queryClient = useQueryClient();
} catch (err) {
  // Fallback if rendered outside QueryClientProvider
}
```

A hook inside `try/catch`. If it ever throws, the hook count changes between renders and
React crashes with the same "order of Hooks" error that BUG-02 produced. Three
`useMutation` calls at lines 100/117/134 appear to be guarded the same way.

**One honest caveat.** `NotesModal.tsx:105` flags `handleCreate` being referenced in an
effect declared above it. Because the reference sits inside a keydown handler, by the time
it fires the `const` is initialised — so it is **probably safe at runtime**, and I am
*not* claiming it explains the unresolved BUG-03 duplicate-key warning. It is worth a look
while someone is in that file, nothing stronger.

**Fix.** Fix the 11 hooks errors first (real bug risk). Then clear `no-unused-vars` and
`no-empty` (mechanical). Then add a lint job to `ci.yml` so it cannot regress. Treat
`exhaustive-deps` warnings as a separate, slower pass — some are deliberate.

### 3.3 Undocumented environment variables — **Medium**

**Measured** — 32 distinct `process.env.*` reads in `backend/src`. Seventeen are absent
from `backend/.env.example`:

```
REDIS_URL  REDIS_HOST  REDIS_PORT  REDIS_PASSWORD  REDIS_USERNAME  REDIS_DB  REDIS_TLS_URL
PRESENCE_DEBOUNCE_MS  PRESENCE_HEARTBEAT_MS  PRESENCE_TTL_SECONDS
SOCKET_RATE_PER_SEC  SOCKET_RATE_BURST  SOCKET_MAX_BUFFER
EVENT_LOOP_LAG_THRESHOLD_MS  DEFAULT_EMBEDDING_MODEL
VERCEL  AWS_LAMBDA_FUNCTION_NAME
```

(The last two are platform-injected and correctly absent.)

**Judgement:** this compounds OT-4 in TODO.md. The scalability work made Redis optional
*and* left it undocumented, so an operator following `.env.example` has no way to learn
that Redis clustering, presence tuning, or socket rate limiting are configurable at all.
Everything Feature 24 built is invisible to the person deploying it.

### 3.4 No error monitoring, and logging is not production-grade — **High**

**Measured.** No Sentry, Datadog, New Relic or Rollbar in either `package.json`. No
structured logger (`winston`/`pino`/`bunyan`).

**Verified in source.** `backend/src/utils/logger.js` is a 27-line wrapper that formats a
timestamp and calls `console.log`/`console.error`. It has no level filtering, no JSON
output for log aggregation, and no request correlation IDs. It is also barely adopted —
raw `console.*` calls are spread across ~50 files.

An `ErrorLog` model exists, so some server errors are persisted to Mongo, and the frontend
has an `ErrorBoundary`. Neither gives alerting.

**Judgement:** in production today, a frontend crash is invisible unless a user reports it,
and a backend error is a line in a log nobody is watching. For a paid product this is the
most consequential operational gap after §3.1. Adding Sentry to both sides is a few hours
and changes debugging from guesswork to evidence.

### 3.5 No socket-layer tests — **High**

**Measured.** 16 backend test files, 18 frontend, 13 e2e.

**Verified in source.** `backend/tests/room.test.js` covers the REST controller (6 tests)
and `roomCommunity.test.js` covers chat channels. **Neither imports `roomManager.js` or
`timerEngine.js`.** There are no socket tests anywhere.

That is precisely where the critical focus-room bugs live (FR-1 participant leak, FR-2
missing authorisation, FR-4 XP to idle users, FR-7 in-process timer). Every one of them
would have been caught by a test that opened two sockets.

### 3.6 Blueprint workflow drift — **Low**

**Measured.** `blueprint/context/current-feature.md` describes Feature 25 (Capacitor) with
`Branch: feature/native-mobile-app-packaging-capacitor-pwa`, status `verified`. The actual
checked-out branch is `feature/friends-only-direct-messaging-and-presence`, and the working
tree is clean.

**Judgement:** harmless day to day, but `/complete` and `/status` read this file, so the
workflow tooling currently has a stale picture. Worth a `/status` pass to resync.

---

## 4. What is in good shape

Stating this explicitly, because a document that only lists problems misrepresents the
project.

- **CI exists and is reasonable** — `ci.yml` (backend tests, frontend build + typecheck,
  Playwright E2E), `codeql.yml` (static security analysis), `dependency-review.yml`.
  The gap is the missing lint job, not the absence of CI.
- **Test baseline is green and non-trivial** — backend 137/137, frontend 84/84, `tsc -b`
  clean. 34 test files is real coverage, even with the §3.5 gap.
- **Security groundwork is done** — OWASP headers verified, CodeQL scanning, dependency
  review, Google Cross-Account Protection documented, rate limiting, input sanitisation.
- **GDPR is genuinely implemented** — `gdprRoutes.js` has consent logging, data export and
  account deletion. Many projects at this stage have none of it.
- **The scalability work is real** — Redis adapters, circuit breakers, event-loop
  monitoring, `secondaryPreferred` reads, compound indexes, 24 dedicated tests.
- **Deployment artefacts exist** — `docker-compose.yml` (redis, mongodb, backend,
  frontend), `vercel.json`, an Nginx config, and a deployment guide.
- **The Chrome extension ships** at v1.1.0 with its own guide and web-store doc.

---

## 5. Recommended order

**Stage 1 — make it operable (before any feature work).**
1. §3.1 — document and verify the split deployment; make socket failure visible.
2. §3.4 — add Sentry to frontend and backend.
3. §3.2 — fix the 11 hooks errors; add a lint job to CI.
4. §3.3 — complete `.env.example`.

**Stage 2 — make it correct.** TODO.md `FR-1..FR-6` (live focus-room security and
correctness bugs), `OT-5` (no subscription-expiry sweep — users keep paid features after
paying stops), then `DB-1`/`DB-2`.

**Stage 3 — make it trustworthy.** TODO.md `FR-7..FR-13` (room timer), plus §3.5 socket
tests written alongside those fixes.

**Stage 4 — resolve the structure.** TODO.md `DEC-1` and `DEC-2`. Roughly 4,300 lines of
UI are currently unreachable across the dashboard and focus-room trees; decide whether to
finish or delete it before adding more surface area.

**Stage 5 — new features.** Build-plan #26 (push) then #27 (calendar). Hold #32 until
§3.1 is resolved.

**Stage 6 — reach.** i18n phases 0-2 from TODO.md §3.

---

## 6. What I did not check

- **The `docs/` tree** beyond the deployment guide — `docs/api`, `docs/architecture`,
  `docs/superpowers` were not reviewed for accuracy against the current code.
- **The Chrome extension's code.** I confirmed it exists at v1.1.0; I did not audit
  `focus-guardian.js` or the content bridge.
- **Capacitor/native builds.** Feature 25 is marked verified; I did not attempt an iOS or
  Android build.
- **Bundle size and frontend performance.** No Lighthouse run, no bundle analysis.
- **Anything at runtime against real data.** `.env` points `MONGO_URI` at a live Atlas
  cluster and I did not connect to it.
- **`admin/` surface.** 19 controllers exist including an admin area; not reviewed.
