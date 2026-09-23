# Dashboard UI/UX Review

**Status:** Review and proposal — nothing in this document has been implemented yet.
**Scope:** The `/dashboard` route, the `FocusCanvas` workspace it actually renders, and the
`src/components/dashboard/` component tree.
**Method:** Source reading plus live measurement in headless Chromium (Playwright) against
`vite` on `localhost:5173`, authenticated via the same guest-seed approach
`scripts/deep-ui-audit.mjs` uses. Viewports: 1440×1200 desktop, 820×1180 tablet,
390×844 mobile.

Every claim below is labelled either **Measured** (I reproduced it in a browser and the
number is the browser's), **Verified in source** (read directly from the file, line cited),
or **Judgement** (my design opinion, no measurement behind it). Where I got something wrong
during the audit, §6 says so.

---

## 1. The short answer

Yes — but the most valuable fix is not a visual one.

**`/dashboard` does not render the dashboard.** `Dashboard.tsx` and six of its nine child
components — 886 lines of stats cards, priority-task lists, progress rings and digests —
are unreachable in the running app. The route exists, the component compiles, a unit test
renders it and passes, and no user has ever seen it. What `/dashboard` actually shows is
`FocusCanvas`: a full-bleed photographic background with a 25:00 timer and an icon dock.

So "improve the dashboard UI/UX" splits into two genuinely different questions, and they
need answering in this order:

1. **Which of the two is the dashboard?** Until that is decided, polishing either one risks
   being wasted work. This is a product call, not an engineering one — see §2.
2. **Given that answer, here is what is wrong with each.** §3 covers the live canvas, §4
   covers the dead tree.

There is also a set of small, real, independently-fixable issues — a dock that hides half
its controls on mobile, 21px tap targets on the most-used control in the app, and
inconsistent naming for the same destination. Those are worth doing regardless of how
question 1 resolves. They are in §3.

---

## 2. The structural problem: two things called "dashboard"

### 2.1 What the routing actually does

**Verified in source.** `src/routes/AppRoutes.tsx:136` declares the route:

```tsx
<Route element={<Layout />}>
  <Route path="/dashboard" element={<Dashboard />} />
```

But `src/components/Layout.tsx:51-81` short-circuits before ever rendering `<Outlet />`:

```tsx
const isFocusView =
  location.pathname === '/dashboard' ||
  location.pathname === '/pomodoro' ||
  isRoomDetail;

if (isFocusView) {
  return (
    <TooltipProvider>
      ...
      {isRoomDetail ? <Outlet /> : <FocusCanvas ... />}
      ...
    </TooltipProvider>
  );
}
```

On `/dashboard`, `isRoomDetail` is false, so the branch renders `<FocusCanvas />`.
`<Outlet />` is never called, so the route's `element` — `<Dashboard />` — never mounts.
`/dashboard` is the only route pointing at `<Dashboard />`, and `/pomodoro` and `/clock` and
`/settings` all `Navigate` to `/dashboard`. There is no path through the app that reaches it.

**Measured.** Loading `/dashboard` at all three viewports and querying the DOM for the
dashboard's own markers returns nothing: no `Live Focus Rooms` heading, no room cards,
`scrollHeight === innerHeight` (the canvas is exactly one viewport tall, the dashboard would
scroll). The screenshot is the timer, not the stats grid.

### 2.2 Why nobody noticed

**Verified in source.** `src/tests/components/Dashboard.test.tsx:93` renders the component
directly:

```tsx
render(<Dashboard />);
```

This bypasses `Layout` entirely, so the test exercises the component in isolation and passes
while the component is unreachable in the app. This is the specific reason 886 lines of dead
UI carry a green test. It is worth remembering as a general lesson: a component test that
mounts a route element directly can never tell you whether the route reaches it.

### 2.3 The dead tree, precisely

**Verified in source.** Of the nine files in `src/components/dashboard/`, three are live and
six are not. The split is exactly "imported by `Dashboard.tsx` only" vs "imported elsewhere":

| File | Lines | Reachable? | Imported by |
|---|---:|---|---|
| `AiInsightsPanel.tsx` | 287 | **Live** | `pages/StudyPage.tsx`, `deepstudy/AiStudyModal.tsx` |
| `StudyPlanCard.tsx` | 169 | **Live** | `pages/StudyPage.tsx`, `deepstudy/AiStudyModal.tsx` |
| `RecommendationsCard.tsx` | 86 | **Live** | `pages/StudyPage.tsx`, `deepstudy/AiStudyModal.tsx` |
| `WelcomeHeader.tsx` | 138 | Dead | `Dashboard.tsx` only |
| `StatsOverview.tsx` | 114 | Dead | `Dashboard.tsx` only |
| `PriorityTasks.tsx` | 124 | Dead | `Dashboard.tsx` only |
| `DailyOverviewChart.tsx` | 99 | Dead | `Dashboard.tsx` only |
| `WeeklyDigestCard.tsx` | 136 | Dead | `Dashboard.tsx` only |
| `FocusRoomsDashboardSection.tsx` | 113 | Dead | `Dashboard.tsx` only |

Plus `Dashboard.tsx` itself at 162 lines. **886 lines dead, 542 live.**

### 2.4 The naming inconsistency this creates

**Verified in source.** The same destination is labelled two different things:

- `src/components/sidebar/Sidebar.tsx:34` — `{ path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }`
- `src/components/BottomMobileNav.tsx:10` — `{ path: '/dashboard', label: 'Focus', icon: LayoutDashboard }`

A desktop user clicks "Dashboard" and gets a timer. The same user on mobile clicks "Focus"
and gets the same timer. The mobile label is the honest one. **Judgement:** whichever way §2.5
resolves, these two should agree, and `LayoutDashboard` (a grid-of-panels glyph) is the wrong
icon for a timer.

### 2.5 The decision to make

**Judgement.** Three coherent options. I am not picking one for you because the right answer
depends on what the product is meant to be, but I do have a preference.

**Option A — Commit to the canvas. Delete the dead tree.**
`FocusCanvas` is clearly the more developed, more distinctive product surface, and the
"immersive focus workspace" framing is a real differentiator. Delete the 886 dead lines,
delete `Dashboard.test.tsx`, rename the sidebar entry to "Focus", drop the `/dashboard` route
element, and move the genuinely useful stats into the existing `Activities` modal (already
in the dock) and `/analytics` (already built and reachable).
*Cost:* low. *Risk:* you lose work that might be wanted later — though git keeps it.

**Option B — Give the dashboard its own route.**
Keep both. Add `/home` or `/overview` rendering `<Dashboard />` through the normal sidebar
layout, fix the bugs in §4, and point the sidebar's "Dashboard" entry there while the mobile
"Focus" entry keeps pointing at `/dashboard`.
*Cost:* medium — §4 lists eight defects that ship the moment this becomes visible.
*Risk:* two overlapping "where do I start" surfaces is a real IA problem in a focus app.

**Option C — Merge.** Fold the two or three genuinely valuable dashboard widgets into the
canvas as an optional overlay panel, delete the rest.
*Cost:* medium-high. *Risk:* clutters the one screen whose value is that it is uncluttered.

**My recommendation: A.** The canvas is the product. The dashboard tree is a half-finished
parallel design whose defects (§4) suggest it was never exercised against real data. Deleting
it removes 886 lines of maintenance surface and one permanently confusing route, and every
number it displays is already available in `/analytics` and the Activities modal. If the stats
matter, Option A's last step — surfacing them where users already look — delivers the value
without the second front door.

---

## 3. The live canvas: issues worth fixing regardless

These affect what users see **today**, and none of them depend on how §2.5 resolves.

### 3.1 The bottom dock hides more than half its controls on mobile — **High**

**Measured.**

| Viewport | Dock content width | Visible width | Hidden |
|---|---:|---:|---:|
| 390×844 mobile | 842px | 364px | **57%** |
| 820×1180 tablet | 882px | 754px | 15% |

**Verified in source.** `focuscanvas/BottomDock.tsx:135` — the dock is
`overflow-x-auto` with every scrollbar affordance explicitly removed:

```
scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden
```

There is no fade edge, no chevron, no page dots. The screenshot confirms it: on a 390px
screen, 7 of 15 controls are visible and the row ends flush at the edge with no visual hint
that it continues. **Focus Rooms, Focus Friends, Leaderboard, Friends Chat, Clock In,
Activities, Deep Focus Mode and the Real-Time Clock toggle are all invisible and
undiscoverable** to a mobile user who does not think to swipe a row that looks complete.

This is the single highest-impact issue in the live app: eight features exist, are built,
and cannot be found.

**Fix options, cheapest first.** (a) Add a gradient fade on the right edge while
`scrollLeft + clientWidth < scrollWidth` — a few lines, restores the "there is more" signal.
(b) Better: on mobile, drop to two rows or collapse categories 3 and 4 behind a single
"More" button — the dock already has `===CATEGORY===` comment groupings and dividers at
lines 165/219/263, so the grouping to collapse along already exists. (c) Best, more work:
let users pin their four or five most-used tools and put the rest in an overflow sheet.

### 3.2 Timer adjustment chips are 21px tall — **High (accessibility)**

**Measured** on 390×844. The `-5 / -1 / +1 / +5 / +10` chips under the timer:

| Control | Width | Height |
|---|---:|---:|
| `-5` | 28px | **21px** |
| `-1` | 26px | **21px** |
| `+1` | 28px | **21px** |
| `+5` | 30px | **21px** |
| `+10` | 34px | **21px** |

WCAG 2.2 SC 2.5.8 (Target Size, Minimum) asks for 24×24 CSS px; the widely-used platform
guidance (iOS HIG, Material) asks for 44×44. These fail both, on the most-used control on
the app's primary screen. They also sit ~8px apart, so mis-taps hit a neighbour and silently
change the timer by the wrong amount.

To be fair to the current design: **the dock buttons are fine.** I measured all 15 and every
one is ≥44×44. The problem is specific to the timer chips and to two secondary controls
(`Custom` and `Playlist`, both 24px tall).

**Fix.** Keep the visual size but extend the hit area — `py-2.5 -my-2.5` or a `::before`
overlay — so the chip looks the same and the touch target reaches 44px. This is a
low-risk change with no visual diff.

### 3.3 The PWA install banner covers the top bar on first paint — **Medium**

**Measured.** At 390×844, the "Install StudyAlone" banner renders across the top of the
viewport on load and occludes `TopUtilityBar` entirely. The user's first impression of the
product is an interstitial asking them to install it, over a UI they have not yet seen.

**Judgement.** Standard practice is to defer the install prompt behind an engagement signal —
after a first completed session, or a second visit. Showing it at t=0 on the first screen
both harms the first impression and converts worse.

### 3.4 Dock tooltips do not appear on keyboard focus — **Low (accessibility)**

**Verified in source.** `deepstudy/IconButton.tsx:43-51` — the tooltip is driven by
`group-hover/btn:opacity-100` only. There is no `group-focus-within` variant, so a keyboard
user tabbing through 15 identical-looking icon buttons gets no visible label.

Credit where due: `IconButton.tsx:30-31` sets **both** `title={label}` and
`aria-label={label}`, so screen-reader users are properly served and this is genuinely minor.
It is the sighted keyboard user who is left out.

**Fix.** Add `group-focus-within/btn:opacity-100 group-focus-within/btn:-translate-y-1`
alongside the existing hover variants. One-line change.

### 3.5 Low-contrast muted text — **Low**

**Measured** with correct `oklch()`/`oklab()` parsing (see §6 — my first attempt at this was
wrong). Two genuine failures against WCAG AA 4.5:1 for body text:

| Text | Size | Measured ratio | Required |
|---|---:|---:|---:|
| `to complete` (`/tasks` stat card) | 11px | 3.36:1 | 4.5:1 |
| `High` (priority filter chip) | 12px | 3.38:1 | 4.5:1 |

Both come from `text-white/40` over a dark surface. **Fix:** raise to `text-white/60`
(≈5.2:1) — a small token change, not a redesign.

This is a much smaller problem than my initial pass suggested, and the app's contrast is
broadly fine. §6 explains the false alarm.

---

## 4. The dead tree: what ships the day it becomes visible

**Only relevant under Option B or C.** Under Option A this section is the argument for
deleting rather than reviving. I audited it because "just point a route at it" is the
tempting cheap move, and these are the reasons it is not actually cheap. All are **verified
in source**; none are measured, because the code cannot currently run.

### 4.1 Correctness

**a. `completedToday` counts the wrong day — `Dashboard.tsx:73-77`.**

```tsx
safeTasks.filter((t) => t.isCompleted && new Date(t.createdAt).toDateString() === today).length
```

This filters on `createdAt`, not on when the task was completed. A task created yesterday and
finished this morning does not count; a task created today and finished next week counts
today. The "Tasks Completed" card is therefore wrong for any task not created and completed
on the same day — which is most of them. Fixing it properly needs a `completedAt` timestamp
on the Task model, which does not currently exist.

**b. "Avg Focus" divides focus minutes by all sessions — `Dashboard.tsx:109-112`.**

```tsx
const averageFocusDuration = useMemo(
  () => (sessions.length ? Math.round(todayMinutes / Math.max(todaySessions.length, 1)) : 0),
  ...
```

`todayMinutes` (line 62-69) sums **only** `type === 'pomodoro'` sessions. `todaySessions`
(line 52-55) is **all** of today's sessions, breaks included. So every short and long break
taken today inflates the denominator and depresses the average. A user who did 4×25min focus
with 3 breaks sees `100/7 = 14 min` instead of `25 min`. The guard on the outer ternary also
tests all-time `sessions.length` while the value uses today's — inconsistent, though harmless.

**c. "Priority Tasks" does not sort by priority — `PriorityTasks.tsx:66`.**

```tsx
{tasks.slice(0, 4).map((task) => (
```

The list takes the first four tasks in whatever order the store supplies. The component
renders a coloured priority bar per task (lines 72-80: red / orange / blue) so the user can
see the priorities — but a low-priority task will sit above a high-priority one, and a high
one can be cut off entirely. The component's name is a promise its code does not keep.

**d. Divide-by-zero into a progress bar — `PriorityTasks.tsx:102`.**

```tsx
value={(task.completedPomodoros / task.estimatedPomodoros) * 100}
```

`estimatedPomodoros` defaults to `1` and has no `min` validator in `backend/src/models/Task.js:22-25`,
so `0` is accepted by the API and yields `NaN` here. **Honest ranking: low.** The default
protects the normal path; this is a latent edge case, not something a typical user hits.
Worth a `Math.min(100, ...)` guard and a `min: 1` on the schema, not worth alarm.

### 4.2 Display and copy

**e. Sub-hour focus time reads as a near-zero decimal — `StatsOverview.tsx:40.`**

```tsx
value: (todayMinutes / 60).toFixed(1),   // label: 'hours'
```

A solid 25-minute session displays as **"0.4 hours"**. For a Pomodoro app, where most users'
daily total is between 25 and 120 minutes, this is the *normal* case rendering at its least
legible and least motivating. Show minutes below 60 and switch to `1h 25m` above it.

**f. The encouragement is hardcoded and fires at zero — `StatsOverview.tsx:53, 63`.**

`sub: 'Keep it up!'` on the streak card and `sub: 'Great work!'` on the tasks card are
static strings. A user opening the app at 9am with a 0-day streak and 0 tasks done is told
"Keep it up!" and "Great work!". **Judgement:** this is the kind of detail that makes a
product feel like it is not paying attention. Make the copy conditional on the value.

**g. All four stat cards are the same grey — `StatsOverview.tsx:34-35, 44-45, 54-55, 64-65`.**

Every card sets `color: 'text-gray-500'` and `bg: 'bg-gray-500/10'`. Line 102 then derives
the progress bar from it:

```tsx
indicatorClassName={`${stat.color.replace('text-', 'bg-')} shadow-[0_0_10px_currentColor]`}
```

so all four progress bars are `bg-gray-500` too. Four metrics that mean entirely different
things — sessions, time, streak, tasks — are visually identical, which removes the main
benefit of a stat-card row (scanning for the one you care about). The `bg` field is computed
and then never used; line 85 hardcodes `bg-secondary` instead. **Judgement:** give each
metric a distinct hue (the icons are already distinct: `Target`, `Clock`, `Flame`,
`CheckCircle2`) — and note that `Flame` for a streak is practically begging for amber.

**h. "pending tasks for today" is not today's — `PriorityTasks.tsx:39`.**

`CardDescription` reads `You have {tasks.length} pending tasks for today`, but the array
passed in is `todayTasks` from `Dashboard.tsx:71` — `safeTasks.filter((t) => !t.isCompleted)`,
i.e. **all** incomplete tasks regardless of date. A user with 40 open tasks is told they have
40 pending "for today". Also, only 4 render, with no "+36 more" affordance.

### 4.3 Missing states

**i. No loading state anywhere in the dashboard tree.**

`useHistoryStore` and `useTaskStore` both expose `isLoading` (`useHistoryStore.ts:31`,
`useTaskStore.ts:22`), and `AiInsightsPanel.tsx:98,107` — one of the *live* components —
consumes it properly. None of the six dead components do. `Dashboard.tsx` renders
immediately from empty arrays, so on every cold load the user would see a fully-composed
dashboard reading **0 sessions, 0 hours, 0% of goal**, plus `PriorityTasks`' cheerful
"All caught up! No pending tasks for today" empty state (lines 51-63) — before any data has
arrived. A false empty state that resolves a moment later is worse than a skeleton: it
briefly tells the user something untrue about their own progress.

**j. `FocusRoomsDashboardSection` has no empty and no loading state — lines 94-103.**

```tsx
<div className="grid grid-cols-1 md:grid-cols-3 gap-5">
  {displayRooms.map((room) => <RoomCard ... />)}
</div>
```

With `rooms` empty — the initial state and the genuine state when nothing is live — this
renders a header promising "Live Focus Rooms", a subtitle promising real-time sessions, the
badge "0 Co-workers Online", and then nothing at all. An empty state here is not decoration;
it is the whole conversion moment ("no rooms live — start one").

**k. Two props are passed and never used — `DailyOverviewChart.tsx:5-19`.**

The interface declares six props and `Dashboard.tsx:136-143` passes all six, but the
destructure takes four. `todayMinutes` and `sessionCount` are dead. Harmless, but it is
evidence for the broader point: this component was wired up and never looked at.

---

## 5. Suggested order of work

Assuming **Option A**, which is what I would do:

**First — the live canvas (ship independently, no decision needed):**
1. Dock scroll affordance on mobile (§3.1) — highest user impact in the app today.
2. Timer chip hit areas (§3.2) — low risk, no visual change.
3. Defer the PWA install prompt (§3.3).
4. Tooltip focus-visible (§3.4) and the two contrast tokens (§3.5) — both one-liners.

**Then — resolve the structure:**
5. Make the §2.5 call.
6. Align the sidebar and mobile nav labels and icon (§2.4).
7. Under A: delete the six dead components, `Dashboard.tsx`, `Dashboard.test.tsx` and the
   `/dashboard` route element; confirm `/analytics` and the Activities modal cover the
   metrics users actually want.

**If Option B or C instead**, §4 becomes a prerequisite, not a follow-up — 4.1a, 4.1b and
4.1c are wrong-number bugs that would be visible on day one, and 4.3i is the first thing
every user would see.

---

## 6. Corrections to my own audit

Recorded because the wrong numbers were alarming and someone reading a draft of this might
otherwise act on them.

**I initially reported the entire sidebar navigation failing contrast at 1.24:1.** That was
wrong. My first measurement script parsed colours with `/\d+/g`, which works for
`rgb(8, 8, 10)` but silently mangles `oklch(0.446 0.043 257.281)` — it extracted
`0, 446, 0` and computed luminance from nonsense. This project's Tailwind tokens are
`oklch`, so essentially every measurement in that pass was invalid. I re-measured by
painting each colour into a 1×1 canvas and reading the composited sRGB pixel back, which
handles any CSS colour syntax. The corrected result is §3.5: two real failures, both minor.
The sidebar passes.

**I also initially suspected the theme system was broken** — `ThemeContext.tsx:25,33` forces
`light` and clears any stored theme, while `Layout.tsx:87` hardcodes `bg-[#08080a] text-white`
for the app shell. I expected light-mode tokens painted on a hardcoded dark shell, i.e.
widespread invisible text. Screenshots of `/tasks` and `/study` show that is **not** what
happens — both render as coherent dark UIs and look fine. The hardcoded-hex components are
consistent with the hardcoded-dark shell. It is still worth noting as a maintenance smell
that the theme system is effectively vestigial while components hardcode hex, but it is not
causing a visible defect today and I am not listing it as a bug.

---

## 7. What I did not check

- **Real data.** All measurements are against a seeded guest user with empty tasks and
  sessions. Behaviour with a large, realistic dataset — long task titles, 200+ sessions,
  many live rooms — is unverified, and several §4 items (h, the 4-item cap) would get worse
  there.
- **The dead tree rendered.** §4 is source review only. It cannot be screenshotted because
  it cannot run.
- **Desktop keyboard traversal end to end.** §3.4 is from source; I did not tab through the
  full canvas to check focus order or traps.
- **Animation and motion.** `prefers-reduced-motion` handling across the Framer Motion
  variants is unaudited.
