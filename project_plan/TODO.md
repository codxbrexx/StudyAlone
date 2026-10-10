# StudyAlone — Consolidated TODO

Single backlog pulled from every review doc in `project_plan/`. Each task links back
to the doc that explains the reasoning and the evidence.

**Source docs:** [FOCUS_ROOM_REVIEW.md](FOCUS_ROOM_REVIEW.md) ·
[DASHBOARD_UI_UX_REVIEW.md](DASHBOARD_UI_UX_REVIEW.md) ·
[I18N_IMPLEMENTATION.md](I18N_IMPLEMENTATION.md) ·
[UI_UX_AUDIT_AND_FIXES.md](UI_UX_AUDIT_AND_FIXES.md) ·
[IMPLEMENTATION_SCALE.md](IMPLEMENTATION_SCALE.md) ·
[PROJECT_STATUS_AND_REMAINING_WORK.md](PROJECT_STATUS_AND_REMAINING_WORK.md)

**Legend** — `P0` live bug or security issue · `P1` high value · `P2` worth doing ·
`P3` nice to have · `DEC` needs your decision before work starts

---

## 0. Decisions blocking other work

These are product calls, not engineering ones. Each one changes which files the tasks
below touch, so answer them first.

- [ ] **DEC-1 — Is the dashboard the canvas or the stats page?**
      `/dashboard` renders `FocusCanvas`, not `Dashboard.tsx`. 886 lines are unreachable.
      Options and my recommendation (Option A: delete the dead tree) in
      [DASHBOARD_UI_UX_REVIEW.md §2.5](DASHBOARD_UI_UX_REVIEW.md).
      *Blocks: §2 tasks below.*

- [ ] **DEC-2 — Finish the canvas migration, or restore the room shell?**
      `/rooms/:id` redirects to `/dashboard`, stranding 2,915 lines including the group
      timer, room goal and room leaderboard. Options in
      [FOCUS_ROOM_REVIEW.md §2.6](FOCUS_ROOM_REVIEW.md) (I recommend Option A).
      *Blocks: §1.3 tasks below.*

- [ ] **DEC-3 — Which languages, and in what order?**
      Input and a suggested India-first phasing in
      [I18N_IMPLEMENTATION.md §3](I18N_IMPLEMENTATION.md).
      *Blocks: all of §3.*

- [x] **DEC-4 — Synergy multiplier: apply it or stop advertising it?**
      Applied: `Math.round(baseXP * synergy.multiplier) + synergy.bonusXP` in `timerEngine.js:70`
      so advertised co-working multipliers (1.2x to 1.5x) are genuinely awarded.

---

## 1. Focus Room

### 1.1 `P0` — live bugs, ship independently of DEC-2

- [x] **FR-1 — Participants are never removed on disconnect.**
      `backend/src/sockets/roomManager.js:281-285` calls `socket.emit("room:leave")`, which
      sends *to the client* on an already-closing socket and does nothing. Closing a tab
      leaves you in the room forever.
      Extract the leave logic to a function; call it from both `room:leave` and `disconnect`.
      Use `$pull` (see FR-6). Add a reaper for rows orphaned by server restarts.
      → [FOCUS_ROOM_REVIEW.md §3.1](FOCUS_ROOM_REVIEW.md)

- [x] **FR-2 — Timer controls have no host or membership check.**
      `roomManager.js:77-88` — any authenticated socket that knows a `roomId` can start,
      pause or reset a stranger's session. Add `assertMember` / `assertHost` guards.
      The pattern already exists at `roomManager.js:235-237` (`room:pin-message`).
      → [FOCUS_ROOM_REVIEW.md §3.2](FOCUS_ROOM_REVIEW.md)

- [x] **FR-3 — Same missing guards on the other room events.**
      `room:update-goal` (`roomManager.js:116`), `room:set-ambient` (`:140`),
      `room:chat-message` (`:174`), and `PATCH /api/rooms/:id/goal`
      (`roomController.js:122`, no host check unlike `closeRoom` at `:108`).

- [x] **FR-4 — XP is awarded to idle users and the log lies about it.**
      `timerEngine.js:50-64` — `focusingCount` filters on `status === "focusing"`, the award
      loop does not. The chat log then claims XP went to N active students while paying
      everyone. With FR-1 unfixed, a closed tab farms XP indefinitely.
      Filter the award loop; derive status from a verified heartbeat, not the client.
      → [FOCUS_ROOM_REVIEW.md §4.2](FOCUS_ROOM_REVIEW.md)

- [x] **FR-5 — Private rooms are listable and readable.**
      `roomController.js:16-20` lets the caller pass `?visibility=private` and get every
      private room. `getRoomById` (`:78`) and `getRoomMessages` (`:219`) check neither
      visibility nor membership, so any logged-in user can read any private room's chat.
      `inviteCode` (`FocusRoom.js:45`) is never checked anywhere.
      → [FOCUS_ROOM_REVIEW.md §3.3](FOCUS_ROOM_REVIEW.md)

- [x] **FR-6 — Closing a room does not stop its timer.**
      `roomController.js:100-117` sets `status = "closed"` but never calls into
      `timerEngine`. The interval keeps ticking and awarding XP.

### 1.2 `P1` — make the timer trustworthy

- [ ] **FR-7 — Move timer state out of process memory.**
      `timerEngine.js:6` holds `setInterval` handles in a module-level `Map`. On two
      instances: a user joining on B gets no timer sync (`getTimerState` → `null`), and a
      second `start-timer` creates a duplicate interval — **double XP, double goal
      progress**. This directly defeats the Redis work in `IMPLEMENTATION_SCALE.md`.
      Store `{ deadline, mode, isActive }` in Redis with a single-owner lock; clients count
      down locally from `deadline`. Fixes FR-8 and FR-10 as a side effect.
      → [FOCUS_ROOM_REVIEW.md §4.4](FOCUS_ROOM_REVIEW.md)

- [ ] **FR-8 — Stop emitting one message per room per second.**
      `timerEngine.js:152`. Broadcast the deadline once, resync every ~15s.

- [x] **FR-9 — Implement the break phase.** `DEC-4` sibling.
      `startRoomTimer` hardcodes `mode: "focus"`; nothing ever sets `shortBreak`/`longBreak`,
      so the `else` branch at `timerEngine.js:135` is dead and
      `timerConfig.shortBreakDuration` / `longBreakDuration` / `autoStart` are read nowhere.
      **Synchronised breaks — the core reason to study in a group — do not exist.**
      → [FOCUS_ROOM_REVIEW.md §4.1](FOCUS_ROOM_REVIEW.md)

- [x] **FR-10 — Timer drift.** `timeLeft -= 1` per `setInterval` tick drifts from wall clock
      over 25 minutes. Derive from `deadline` instead.

- [x] **FR-11 — Atomic participant updates.** `roomManager.js:12-33` and `:264-269` do
      read-modify-`save()`; two simultaneous joins lose one. Use `$push`/`$pull`.

- [x] **FR-12 — Enforce `maxParticipants`.** Defined at `FocusRoom.js:29-34`, collected by
      `CreateRoomModal`, never checked in `room:join`.

- [x] **FR-13 — Batch the XP awards.** `timerEngine.js:58-64` does sequential `await` per
      participant inside a 1-second interval callback; 100 round trips for a full room.

### 1.3 `P1` — structure (needs DEC-2)

- [ ] **FR-14 — Under Option A:** port `GroupTimerPanel` (215), `RoomGoalWidget` (193) and
      `RoomLeaderboardPanel` (156) into canvas dock panels; delete `FocusRoomShell` and the
      rest of the stranded tree.
- [x] **FR-15 — Under Option B:** delete the two redirects in `FocusRoomPage.tsx:28` and
      `:37-41`. `Layout.tsx:50` already has the `isRoomDetail` branch for this.
- [x] **FR-16 — Fix the return-to-room loop.** `Layout.tsx:128` and
      `UniversalBottomNav.tsx:65` navigate to `/rooms/:id`, which now properly renders
      `FocusRoomShell` instead of bouncing back to `/dashboard`.
- [ ] **FR-17 — Delete the 4 orphan files** imported by nothing: `ParticipantList` (124),
      `RoomTimer` (126), `AmbientSoundMixer` (81), and `RoomCard` (213, only used by the
      unreachable `FocusRoomsDashboardSection`).

### 1.4 `P2` — UX against the use case

- [x] **FR-18 — Rank the lobby by liveness, not `createdAt`.** `roomController.js:25` sorts
      active focusing rooms first, then participant count, stream match, and `createdAt`,
      using `.lean()` for high performance.
- [ ] **FR-19 — Verify participant status.** `participants[].status` is whatever the client
      claims (`roomManager.js:91`). Tie it to timer state + heartbeat; expire to `away`.
- [ ] **FR-20 — Give room cards a reason to pick one.** Show focus length, goal progress,
      whether a session is running and time left.
- [ ] **FR-21 — Show "break in MM:SS"** for users joining mid-session.
- [x] **FR-22 — Handle empty rooms.** In `roomManager.js:handleLeave`, when the last user
      leaves, reset status to "waiting" and stop active timer intervals.

### 1.5 `P1` — tests (none exist for server room logic)

- [x] **FR-23** — disconnect removes the participant (would have caught FR-1)
- [x] **FR-24** — a non-host cannot start/pause/reset a timer (FR-2)
- [x] **FR-25** — XP goes only to `focusing` participants, and the log count equals the
      number actually paid (FR-4)
- [x] **FR-26** — `?visibility=private` does not leak rooms (FR-5)
- [ ] **FR-27** — two instances do not double-award (FR-7)
- [x] **FR-28** — a **route** test asserting `/rooms/:id` renders the room invitation and
      `FocusRoomShell` without bouncing to `/dashboard` (`FocusRoomPage.test.tsx`).

---

## 2. Dashboard

### 2.1 `P1` — live canvas, ship independently of DEC-1

- [x] **DB-1 — The mobile dock hides 57% of its controls.**
      Measured: 842px of content in a 364px viewport (and 882/754 on tablet).
      `BottomDock.tsx:135` is `overflow-x-auto` with every scrollbar affordance removed
      (`scrollbar-hide no-scrollbar [&::-webkit-scrollbar]:hidden`) and no fade or chevron.
      **8 features are invisible and undiscoverable**: Focus Rooms, Friends, Leaderboard,
      Chat, Clock In, Activities, Deep Focus, Real-Time Clock.
      Cheapest fix: gradient fade while `scrollLeft + clientWidth < scrollWidth`.
      Better: collapse categories 3-4 behind "More" — the groupings already exist as
      comments/dividers at `:165`, `:219`, `:263`.
      → [DASHBOARD_UI_UX_REVIEW.md §3.1](DASHBOARD_UI_UX_REVIEW.md)

- [x] **DB-2 — Timer chips are 21px tall.**
      Measured at 390px: `-5`/`-1`/`+1`/`+5`/`+10` are 26-34 × **21px**, below both WCAG 2.2
      (24px) and platform guidance (44px), on the most-used control in the app, ~8px apart.
      Fix with `py-2.5 -my-2.5` or a `::before` overlay — no visual change.
      *(The 15 dock buttons are all ≥44px and are fine.)*
      → [DASHBOARD_UI_UX_REVIEW.md §3.2](DASHBOARD_UI_UX_REVIEW.md)

- [x] **DB-3 — Defer the PWA install banner.** It covers `TopUtilityBar` entirely on first
      paint at mobile. Gate it behind a completed session or a second visit.

- [x] **DB-4 — Dock tooltips don't show on keyboard focus.** `IconButton.tsx:43-51` is
      `group-hover` only. Add `group-focus-within/btn:opacity-100`. One line.
      *(`aria-label` and `title` are both set at `:30-31`, so screen readers are fine — this
      is the sighted keyboard user.)*

- [x] **DB-5 — Two low-contrast tokens.** `text-white/40` measures 3.36:1 and 3.38:1 against
      4.5:1 required. Raise to `text-white/60` (≈5.2:1).

### 2.2 `P2` — structure (needs DEC-1)

- [ ] **DB-6 — Align the nav naming.** `Sidebar.tsx:34` says "Dashboard", `BottomMobileNav.tsx:10`
      says "Focus" — same path, same `LayoutDashboard` icon, both lead to a timer.
- [ ] **DB-7 — Under Option A:** delete `Dashboard.tsx` + the 6 dead children +
      `Dashboard.test.tsx` + the `/dashboard` route element; confirm `/analytics` and the
      Activities modal cover the metrics.
- [ ] **DB-8 — Under Option B or C:** §4 of the review becomes a prerequisite — see DB-9..DB-16.

### 2.3 `P2` — only if the dashboard is revived (DEC-1 = B or C)

- [ ] **DB-9** — `completedToday` filters on `createdAt`, not completion date
      (`Dashboard.tsx:73-77`). Needs a `completedAt` field on Task, which doesn't exist.
- [ ] **DB-10** — "Avg Focus" divides focus-only minutes by *all* sessions including breaks
      (`Dashboard.tsx:109-112`): 4×25min + 3 breaks shows `14 min`, not `25`.
- [ ] **DB-11** — "Priority Tasks" doesn't sort by priority (`PriorityTasks.tsx:66` is a raw
      `slice(0,4)`); a low-priority task can outrank a high one, or cut it off entirely.
- [ ] **DB-12** — `NaN` progress when `estimatedPomodoros` is 0 (`PriorityTasks.tsx:102`;
      no `min: 1` on `Task.js:22-25`). Latent edge case, low.
- [ ] **DB-13** — A 25-minute session displays as **"0.4 hours"** (`StatsOverview.tsx:40`).
      Show minutes below 60.
- [ ] **DB-14** — Hardcoded "Keep it up!" / "Great work!" shown at zero streak and zero tasks
      (`StatsOverview.tsx:53, 63`).
- [ ] **DB-15** — All 4 stat cards are the same grey (`text-gray-500`), including their
      progress bars via the `.replace('text-','bg-')` at `:102`. The computed `bg` field is
      never used — `:85` hardcodes `bg-secondary`.
- [ ] **DB-16** — No loading states anywhere in the dashboard tree, though both stores expose
      `isLoading` and the *live* `AiInsightsPanel.tsx:98,107` uses it properly. Cold load
      shows a false "0 sessions / All caught up!" before data arrives.
      Also `FocusRoomsDashboardSection.tsx:94-103` has no empty state — an empty room grid
      under a header promising "Live Focus Rooms".

---

## 3. Internationalisation

Full detail, code and rationale in [I18N_IMPLEMENTATION.md](I18N_IMPLEMENTATION.md).
Needs DEC-3.

### 3.1 `P1` — Phase 0: foundation (~1-2 days)

- [ ] **I18N-1** — Install `i18next react-i18next i18next-resources-to-backend i18next-browser-languagedetector`
- [ ] **I18N-2** — Create `src/i18n/{index.ts,locales.ts,useLocale.ts}` (§5.1, §5.3)
- [ ] **I18N-3** — Wire into `main.tsx`: side-effect import + `<Suspense>`, keeping
      `GoogleOAuthProvider` outside `StrictMode` as the existing comment describes (§5.2)
- [ ] **I18N-4** — Language picker in `SettingsModal.tsx` and `Footer.tsx`, showing **native**
      names (`हिन्दी`, not "Hindi")
- [ ] **I18N-5** — Add `language` to `backend/src/models/User.js` (near `country`, `:70`) and
      expose it on the preferences route. *There is no locale field today.*

### 3.2 `P1` — Phase 1: prove the pipeline (~3-5 days)

- [ ] **I18N-6** — Migrate `common` + `landing` namespaces to `t()`
- [ ] **I18N-7** — **Solve the font problem.** The four loaded families (Instrument Serif,
      Lora, Manrope, JetBrains Mono) cover **no** Indic, Arabic or CJK script. Hindi would
      fall back to OS defaults, worst on `font-serif` headings. Per-`:lang()` CSS custom
      properties; load script fonts only for locales that need them (§7).
- [ ] **I18N-8** — Re-check layout after: Devanagari/Bengali have taller ascenders. Retest
      `StatsOverview` truncation, dock tooltips (`whitespace-nowrap`), `line-clamp-2`.

### 3.3 `P1` — Phase 2: errors and toasts (~2-3 days)

- [ ] **I18N-9** — Backend returns stable `code`s, not prose (~100 `message:` strings). Keep
      `message` as the English fallback. Extend the existing `CIRCUIT_OPEN` pattern in
      `errorMiddleware.js` rather than inventing a second one (§11.2).
- [ ] **I18N-10** — Migrate the **263** `toast.*()` call sites

### 3.4 `P2` — Phase 3-6

- [ ] **I18N-11** — `dashboard`, `tasks`, `notes`, `rooms`, `settings` namespaces (~5-8 days)
- [ ] **I18N-12** — Locale-aware dates/numbers/currency: 82 `toLocaleDateString`/`Intl` call
      sites currently pass no locale; centralise currency for the 360 hardcoded `₹`/`$` (§8)
- [ ] **I18N-13** — Plurals via `Intl.PluralRules`. Note `PriorityTasks.tsx:39` hardcodes a
      plural and is wrong at `count === 1`.
- [ ] **I18N-14** — URL prefixes (`/hi/`), `hreflang`, per-locale `og:` meta. `index.html:2`
      hardcodes `lang="en"` (§10)
- [ ] **I18N-15** — CI gate failing the build on a missing key; dev-only pseudo-locale
      (`en-XA`) to catch unwrapped strings and expansion overflow; add a locale dimension to
      `scripts/deep-ui-audit.mjs` (§12)
- [ ] **I18N-16** — Thread locale into `llmService.js` — **no language handling exists**, so a
      Hindi user gets a translated UI around English AI output. Key any AI cache by language.
- [ ] **I18N-17** — Localise emails in `sendEmail.js` (the one place the server must translate)

### 3.5 `P3` — RTL, only on real demand

- [ ] **I18N-18** — Rename 546 physical direction classes to logical (`ml-`→`ms-`,
      `left-`→`start-`…). **0 logical classes exist today.** Harmless in LTR; do it
      incrementally so RTL becomes a decision rather than a rewrite (§9).
- [ ] **I18N-19** — Then the rest of RTL: mirrored icons, Framer Motion `x` sign flips, dock
      scroll origin, Recharts axes, `<bdi>` for mixed-direction text.

---

## 4. Other open items

- [ ] **OT-1 `P1` — Add route-level tests.** The same blind spot produced **both** dead-UI
      findings: `Dashboard.test.tsx:93` renders `<Dashboard />` directly and passes while the
      route never reaches it. A component test that mounts a route element directly can never
      tell you the route renders it. Pairs with FR-28.

- [ ] **OT-2 `P3` — BUG-03: `NotesModal` duplicate-key warning.** Cosmetic, non-crashing,
      **still not root-caused after two full passes**. Ruled out with evidence: both `.map()`
      calls (empty arrays on every firing render), `<ReactQuill>` (unmounted in that state),
      `AnimatePresence` misuse (one direct child), and StrictMode. Needs interactive React
      DevTools — not reachable from this headless environment.
      → [UI_UX_AUDIT_AND_FIXES.md §2](UI_UX_AUDIT_AND_FIXES.md)

- [ ] **OT-3 `P2` — No load test has ever been run.** The SLA table in
      `IMPLEMENTATION_SCALE.md §1` is a design target copied from the spec, not a measured
      result. Needs real Redis, a multi-node deploy, and k6/Artillery — none exist in this
      repo or CI.

- [ ] **OT-4 `P2` — Redis is entirely optional today.** No `REDIS_URL` is fully supported and
      is what CI runs, so the 1M-user architecture is opt-in infrastructure a fresh deploy
      does not get. Decide whether to require it in production and fail loudly if absent.

- [x] **OT-5 `P1` — No subscription-expiry sweep.** `User.subscription` carries
      `currentPeriodEnd` and `cancelAtPeriodEnd`, but `routes/cronRoutes.js` only runs log
      cleanup — **nothing downgrades a user whose paid period ended.** Billing correctness,
      flagged in the scalability doc as out of its scope so it wouldn't be lost.
      Implemented: period expiry check in `entitlements.js` (`can` & `getQuota`) and automated
      daily `sweepExpiredSubscriptions()` in `routes/cronRoutes.js` with comprehensive test suite.

- [ ] **OT-6 `P3` — Theme system is vestigial.** `ThemeContext.tsx:25,33` forces `light` and
      clears stored themes, while `Layout.tsx:87` hardcodes `bg-[#08080a] text-white`.
      **Not currently causing a visible defect** — both render as coherent dark UIs — but it
      is a maintenance trap and blocks ever shipping a real light mode.

- [ ] **OT-7 `P3` — Two landing pages exist.** `LandingPage.tsx` and `LandingPageModern.tsx`;
      `AppRoutes.tsx:123` serves the Modern one on `/`. Check whether the other is dead
      before spending i18n effort on it.

- [ ] **OT-8 `P2` — `useRoomStore.ts` (990 lines) not audited in depth.** `joinRoom` registers
      ~15 `socket.on` handlers (`:402-596`); **possible listener leak on repeated joins —
      unconfirmed either way.** Worth checking.

- [ ] **OT-9 `P3` — `RoomMessage` has no retention policy.** Every completed session writes a
      `pomodoro-logs` row.

---

## 5. Production readiness

From [PROJECT_STATUS_AND_REMAINING_WORK.md](PROJECT_STATUS_AND_REMAINING_WORK.md) §3.
These are operability gaps, not feature work, and none appear in the other review docs.

- [x] **PR-1 `P0` — Real-time is absent from the Vercel deployment path.**
      `api/index.js` exports the Express app and **never calls `initSocketServer`** (that
      call exists only in `backend/src/server.js:22`). `vercel.json` has no `/socket.io/`
      route, and `@vercel/node` is serverless anyway. A split deployment *is* the intended
      architecture (`docs/guides/deployment.md:9` recommends Render), but
      **`VITE_SOCKET_URL` is missing from `frontend/.env.example`** — unset, the client
      silently falls back to the Vercel domain and every socket dies with no visible error.
      Fix: document the var, surface a visible "realtime unavailable" state, and correct
      the deployment guide (it says `your-api.vercel.app` at lines 72/80).

- [ ] **PR-2 `P1` — Add error monitoring.** No Sentry/Datadog/New Relic anywhere.
      `utils/logger.js` is a 27-line `console.log` wrapper with no levels, no JSON output
      and no request IDs, and is barely adopted (~50 files use raw `console.*`). Today a
      production crash is invisible unless a user reports it.

- [x] **PR-3 `P1` — Fix the 11 React hooks lint errors.** `npm run lint` reports
      **92 problems (73 errors)**. The dangerous ones are the same bug classes already
      fixed by hand as BUG-01/BUG-02:
      - `CalendarView.tsx:42,100,117,134` — 4 × `rules-of-hooks`; `useQueryClient()` sits
        inside a `try/catch`, so a throw changes hook count and crashes React
      - 5 × `set-state-in-effect` (`CalendarEventDialog:43`, `EditProfileModal:46`,
        `DownloadSection:68`, `InstallAppPrompt:45`, `RoomChatPanel:91`)
      - 2 × `purity` — `Date.now()` during render (`Profile:196`,
        `FloatingParticipantsList:55`)
      *(`NotesModal.tsx:105` also flags `immutability`, but it is probably safe at runtime
      and is **not** a confirmed explanation for OT-2.)*

- [x] **PR-4 `P1` — Add a lint job to `.github/workflows/ci.yml`.** CI runs backend tests,
      frontend build/typecheck and Playwright — **but never lint**, which is why 73 errors
      accumulated. Do this after PR-3 so it starts green.

- [x] **PR-5 `P2` — Clear the remaining 62 lint errors.** 29 `no-unused-vars`,
      27 `no-empty`, 3 `prefer-const`, 2 `react-refresh/only-export-components`. Mechanical.
      Treat the 19 `exhaustive-deps` warnings as a separate, slower pass — some are deliberate.

- [x] **PR-6 `P2` — Document 17 missing env vars in `backend/.env.example`:**
      all 7 `REDIS_*`, 3 `PRESENCE_*`, 3 `SOCKET_*`, `EVENT_LOOP_LAG_THRESHOLD_MS`,
      `DEFAULT_EMBEDDING_MODEL`. Compounds OT-4 — everything Feature 24 built is currently
      invisible to whoever deploys it.

- [ ] **PR-7 `P1` — Add socket-layer tests.** `room.test.js` (6 tests) covers the REST
      controller and `roomCommunity.test.js` covers channels, but **neither imports
      `roomManager.js` or `timerEngine.js`**. Pairs with FR-23..FR-27.

- [ ] **PR-8 `P3` — Resync Blueprint state.** `blueprint/context/current-feature.md` names
      branch `feature/native-mobile-app-packaging-capacitor-pwa` (Feature 25, verified);
      the checked-out branch is `feature/friends-only-direct-messaging-and-presence`.
      `/status` and `/complete` read that file.

---

## 6. Remaining build-plan features

**25 of 33 built.** #29 (AI Voice Coach) and #30 (Whiteboard) are deferred in the plan
text itself, leaving six. Reasoning in
[PROJECT_STATUS_AND_REMAINING_WORK.md §2](PROJECT_STATUS_AND_REMAINING_WORK.md).

- [ ] **BP-26 `P1`** — Native push notifications & Dynamic Island. Capacitor (#25) already
      ships; push is what makes installing it worthwhile, and streak reminders are the
      retention hook.
- [ ] **BP-27 `P2`** — Calendar two-way sync (Google/Outlook/iCal). Self-contained.
- [ ] **BP-28 `P2`** — Spaced repetition (SM-2 / FSRS). Largest of the six.
- [ ] **BP-31 `P3`** — Campus/institutional portals (SAML SSO). Sales-led.
- [ ] **BP-32 `P3`** — Global edge infra (K8s/Terraform). **Hold until PR-1 is resolved** —
      no point engineering multi-region for a socket layer that isn't deployed.
- [ ] **BP-33 `P3`** — Desktop apps (Tauri) + distraction blocker.

---

## Suggested order

1. **PR-1, PR-2, PR-3, PR-4, PR-6** — operability. Without these, real-time is silently
   dead on Vercel, crashes are invisible, and the linter's 11 hook errors keep shipping.
2. **DEC-1..DEC-4** — cheap to answer, they unblock everything else.
3. **FR-1..FR-6** — the only genuinely *live* security and correctness bugs on this list.
4. **OT-5** — users keep paid features after paying stops.
5. **DB-1, DB-2** — highest user-visible impact in the shipping app, both small.
6. **FR-7..FR-13 + PR-7** — make the room timer trustworthy, with tests alongside.
7. **DEC-1/DEC-2 follow-through** — ~4,300 lines of UI are unreachable; finish or delete
   before adding more surface area.
8. **BP-26, BP-27** — the two remaining features worth doing next.
9. **I18N-1..I18N-10** — a genuinely bilingual public site.
10. Everything else by priority tag.

---

## Verification

Per `AGENTS.md`, after any batch:

```bash
npm run qa                  # master QA, 5 phases
npm run qa:tests            # Jest + Vitest
npm run lint --prefix frontend
```

Current baseline: backend **137/137**, frontend **84/84**, `tsc -b` clean.
