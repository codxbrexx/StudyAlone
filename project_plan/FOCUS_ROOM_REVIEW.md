# Focus Room — Use Case Review & Improvement Plan

**Status:** Review and proposal. Nothing here is implemented yet.

**Scope:** `FocusRoom` end to end — `backend/src/models/FocusRoom.js`,
`roomController.js`, `sockets/roomManager.js`, `sockets/timerEngine.js`,
`frontend/src/store/useRoomStore.ts`, and the ~6,300 lines of room UI under
`src/components/rooms/`.

**Method:** Source reading, plus two isolated React tests written to prove the routing
claim in §2 rather than assert it. I deliberately **did not** run the backend: `.env`
points `MONGO_URI` at a live Atlas cluster, and creating test rooms would write to your
real database.

Claims are labelled **Verified in source** (read, line cited), **Proven by test** (I ran
it, output quoted), or **Judgement** (my opinion, no measurement).

---

## 1. What a Focus Room is actually for

Before judging the code, the use case has to be explicit — otherwise "improvement" is
just taste.

A focus room exists to solve **one** problem: *studying alone is hard to sustain.* It
borrows the mechanics of a library reading room or a study-with-me stream. The value is
not the timer — users already have a timer on the canvas. The value is:

1. **Social pressure.** Others can see whether you are focusing. You don't quit at minute
   6 because leaving is visible.
2. **Synchronisation.** Everyone breaks at the same time, so a break is a shared event and
   not a slide into distraction.
3. **A shared, visible target.** "This room does 120 minutes today" converts a private
   intention into a group commitment.
4. **Low-friction presence.** No video, no talking, no performance — just the felt sense
   that someone else is working too.
5. **Light competition.** A room leaderboard for the people you actually sat with.

That maps almost exactly onto what the schema already models — `focusGoal`,
`participants[].status`, `participants[].focusMinutes`, synergy multipliers, room chat
channels. **The data model understands the use case well.** The problems are all in what
happens to that model at runtime.

Judged against those five points, here is the verdict:

| Use case | Modelled? | Actually works? |
|---|---|---|
| 1. Social pressure | Yes (`status`) | **Partly** — status is self-reported and never verified (§4.2) |
| 2. Synchronisation | Yes (`timerConfig`) | **No** — break phase is dead code (§4.1) |
| 3. Shared target | Yes (`focusGoal`) | Works, but the widget is unreachable (§2) |
| 4. Low-friction presence | Yes (`participants`) | **No** — the list never empties (§3.1) |
| 5. Light competition | Yes (`xpEarned`) | **No** — XP goes to idle users too (§4.2) |

---

## 2. The structural problem: the room UI is unreachable

**Every one of the 9 places in the app that navigates to `/rooms/:id` lands on a page
that immediately redirects to `/dashboard`.**

### 2.1 Verified in source

`src/pages/FocusRoomPage.tsx`:

```tsx
const [hasAcceptedJoin, setHasAcceptedJoin] = useState(!!isAlreadyJoined);

const handleAcceptJoin = async () => {
  if (roomId) await joinRoom(roomId);
  navigate('/dashboard');          // ← line 28
  setHasAcceptedJoin(true);
};

useEffect(() => {
  if (hasAcceptedJoin) navigate('/dashboard');   // ← lines 37-41
}, [hasAcceptedJoin, navigate]);

// …
return <FocusRoomShell room={targetedRoom} … />;  // ← line 75, never reached
```

Both routes into the shell redirect away. A returning member (`isAlreadyJoined` true)
redirects on mount; a fresh joiner redirects inside `handleAcceptJoin`.

### 2.2 Proven by test

I wrote two throwaway tests against the real component with the store and child components
mocked, then deleted them. Output:

```
>>> PROBE 1 (already-joined user):  shell=false  dashboard=true  invite=false
>>> PROBE 2 (fresh join):
      BEFORE:      joinbtn=true   shell=false
      AFTER CLICK: shell=false    dashboard=true
```

`FocusRoomShell` does not render in either path.

### 2.3 What that strands

**Verified in source** — `focusroom/` is 3,320 lines. Three of its components are reached
from `FocusCanvas`/`TopUtilityBar` and are fine (`FloatingParticipantsList`, `RoomChat`,
`RoomSettingsPopover`). The remaining **2,915 lines are unreachable**, including every
component that delivers use cases 2, 3 and 5:

| Stranded component | Lines | Use case it was built for |
|---|---:|---|
| `RoomChatPanel` | 334 | Multi-channel room chat |
| `RoomControlBar` | 262 | Room session controls |
| `GroupTimerPanel` | 215 | **Synchronisation (UC2)** |
| `ParticipantRail` | 199 | **Presence (UC4)** |
| `RoomGoalWidget` | 193 | **Shared target (UC3)** |
| `MyTasksPanel` | 191 | Shared task visibility |
| `ParticipantProfileModal` | 183 | Social |
| `RoomLeaderboardPanel` | 156 | **Competition (UC5)** |
| `FocusRoomShell` + 11 others | 1,182 | Shell, scene, panels |

Plus three files imported by nothing at all — `ParticipantList` (124),
`RoomTimer` (126), `AmbientSoundMixer` (81) — and `RoomCard` (213), which only
`FocusRoomsDashboardSection` imports, itself unreachable (see
`DASHBOARD_UI_UX_REVIEW.md` §2). **~3,400 lines of room UI total.**

### 2.4 In fairness: the room is not broken, it is reduced

`FocusCanvas.tsx:319-322` does render a room experience when `activeRoom` is set — the
room's ambient scene, a floating participant list, and room chat, plus a chat bar in the
dock (`BottomDock.tsx:111-130`).

So the redirect looks like a deliberate "unified canvas" direction — `AppRoutes.tsx:153`
even comments *"CANVAS INTEGRATED MODAL REDIRECTS (Unified Dashboard Experience)"*.

**The honest reading is that the migration was started and never finished.** The canvas
got presence and chat (UC1, UC4). It never got the group timer, the room goal widget, or
the room leaderboard — precisely UC2, UC3 and UC5, the three things that distinguish a
focus room from "a timer with a chat window".

### 2.5 The loop this creates

`ActiveRoomWidget` is live (`Layout.tsx:127`) and its "open room" action navigates to
`/rooms/:id` (`Layout.tsx:128`) — which redirects straight back to `/dashboard`. The same
is true of the "Return to Room" button in `UniversalBottomNav.tsx:65`.

**Judgement:** a visible button that returns the user to where they already are reads as a
broken app, and it is the single most likely thing a new user notices.

### 2.6 The decision to make

**Option A — Finish the canvas migration.** Port `GroupTimerPanel`, `RoomGoalWidget` and
`RoomLeaderboardPanel` into the canvas as dock-opened panels (the dock already hosts 15
such panels). Delete the shell and the rest. Fix `ActiveRoomWidget` to open the goal panel
instead of navigating.
*Cost:* medium. *Benefit:* one coherent surface; the canvas is clearly the product.

**Option B — Restore the dedicated room shell.** Delete the two redirects in
`FocusRoomPage.tsx` and let `/rooms/:id` render `FocusRoomShell`. `Layout.tsx:50` already
has an `isRoomDetail` branch that renders `<Outlet />` for exactly this.
*Cost:* low to make it render — but the shell has never run against real data, so treat
everything in §3 and §4 as newly-exposed.

**My recommendation: A.** The canvas is where users already are, the dock is already the
navigation model, and Option B creates a second immersive full-screen surface that
competes with it. Option A is more work but ends with one place a focus session happens.

Whichever is chosen, **decide before touching §3/§4** — the fixes land in different files.

---

## 3. Correctness bugs (backend, would affect real users today)

These are live now. They do not depend on §2.

### 3.1 Participants are never removed on disconnect — **Critical**

**Verified in source.** `sockets/roomManager.js:281-285`:

```js
socket.on("disconnect", async () => {
  if (socket.currentRoomId) {
    socket.emit("room:leave");     // ← wrong direction
  }
});
```

On the server, `socket.emit()` sends **to that client**. It does not invoke the server's
own `socket.on("room:leave")` handler. And the socket is already disconnecting, so the
client never receives it either. **The emit does nothing at all.**

Result: closing the tab, losing wifi, or the laptop sleeping leaves the user in
`room.participants` **forever**. Only an explicit click on "leave" removes them.

This destroys use case 4 outright. A room shows 18 people; 2 are actually there. Once
presence is untrustworthy, the social pressure that justifies the whole feature is gone —
and it compounds with §4.2 (ghosts keep earning XP) and §4.4 (ghost rooms never go idle).

**Fix.** Extract the leave logic into a function and call it directly:

```js
async function handleLeave(io, socket, user) {
  const roomId = socket.currentRoomId;
  if (!roomId) return;
  socket.leave(roomId);
  socket.currentRoomId = null;
  if (!user.isGuest) {
    await FocusRoom.findByIdAndUpdate(roomId, {
      $pull: { participants: { user: user._id } },
    });
  }
  io.to(roomId).emit("room:user-left", { userId: user._id, userName: user.name });
}

socket.on("room:leave", () => handleLeave(io, socket, user));
socket.on("disconnect", () => handleLeave(io, socket, user));
```

Note the `$pull` — see §3.4 for why the current read-modify-save is also wrong.

**Also needed:** a reaper for rows orphaned by server restarts. A participant whose
`joinedAt` is older than N hours with no live socket should be swept.

### 3.2 Anyone can control anyone's room — **Critical**

**Verified in source.** `roomManager.js:77-88`:

```js
socket.on("room:start-timer", async ({ roomId, durationMinutes }) => {
  startRoomTimer(io, roomId, durationMinutes || 25);
  await FocusRoom.findByIdAndUpdate(roomId, { status: "focusing" });
});
socket.on("room:pause-timer", ({ roomId }) => pauseRoomTimer(io, roomId));
socket.on("room:reset-timer", ({ roomId, durationMinutes }) => resetRoomTimer(io, roomId, …));
```

There is **no host check and no membership check**. Any authenticated socket that knows a
`roomId` can start, pause or reset the timer for a room it never joined. Mid-session, for
everybody.

This is not a theoretical gap — `room:pin-message` in the same file (lines 235-237) *does*
check `isHost`/`isAdmin`, and `closeRoom` in the controller (line 108) checks host. The
pattern exists; the timer handlers just skip it.

Same issue on:
- `room:update-goal` (line 116) — anyone can rewrite the room's shared target
- `room:set-ambient` (line 140) — anyone can change everyone's audio
- `room:chat-message` (line 174) — post into a room you never joined
- `PATCH /api/rooms/:id/goal` (`roomController.js:122`) — same over REST, no host check

**Fix.** A guard applied to every room event:

```js
function assertMember(socket, roomId) {
  if (socket.currentRoomId !== roomId) throw new Error("Not a member of this room");
}
async function assertHost(roomId, user) {
  const room = await FocusRoom.findById(roomId).select("host");
  if (!room || room.host.toString() !== user._id.toString()) throw new Error("Host only");
}
```

**Judgement on policy:** timer control and goal changes should be **host-only**; ambient
audio host-only or majority-vote; chat membership-only. A room where any passer-by can
reset your 25-minute timer is not a place anyone will study twice.

### 3.3 Private rooms are listable and readable — **High**

**Verified in source.** `roomController.js:16-20`:

```js
if (visibility) {
  filter.visibility = visibility;     // ← caller-controlled
} else {
  filter.visibility = { $in: ["public", "stream"] };
}
```

`GET /api/rooms?visibility=private` returns **every private room**, with host and
participants populated. The `inviteCode` mechanism (`FocusRoom.js:45`) is never checked
anywhere.

Compounding it, neither `getRoomById` (line 78) nor `getRoomMessages` (line 219) checks
visibility or membership — so any authenticated user can read any private room's full
chat history by ID.

All routes are behind `protect`, so this needs a logged-in account, not an anonymous one.
It is still a privacy break: "private" currently means nothing.

**Fix.** Never let the client pick `visibility`. Return public/stream rooms, plus private
rooms the caller hosts or belongs to. Gate `getRoomById`/`getRoomMessages` on membership
or a matching `inviteCode`.

### 3.4 Lost-update race on the participants array — **Medium**

**Verified in source.** `roomManager.js:12-33` reads the room, pushes to
`room.participants`, and calls `room.save()`. Two users joining within the same tick both
read the pre-push array and the second `save()` overwrites the first. The same pattern is
in `room:leave` (lines 264-269).

**Fix.** Atomic operators — `$push` with `$ne` guard for join, `$pull` for leave. This also
makes §3.1's fix a single round trip.

### 3.5 `maxParticipants` is never enforced — **Medium**

**Verified in source.** The model defines it (`FocusRoom.js:29-34`, default 25, max 100)
and `CreateRoomModal` collects it, but `room:join` never compares
`room.participants.length` against it. A 5-person room can hold 500.

Combined with §3.1, rooms only ever grow.

---

## 4. The timer engine — where the use case actually breaks

`sockets/timerEngine.js` is the heart of the feature and has the most serious problems.

### 4.1 There is no break phase — **High**

**Verified in source.** `startRoomTimer` hardcodes `mode: "focus"` (line 24) and on
completion clears the interval and deletes the room from `activeTimers` (lines 36-37).
**Nothing in the codebase ever sets `mode` to `shortBreak` or `longBreak`.**

Therefore:
- The `else` branch at line 135 handling break completion is **dead code**.
- `timerConfig.shortBreakDuration`, `longBreakDuration` and `autoStart`
  (`FocusRoom.js:50-53`) are **never read anywhere**.
- `room:timer-complete` announces `nextMode: "shortBreak"` (line 101) — a break that will
  never start.

**Use case 2 — synchronised breaks — does not exist.** What ships is a shared countdown
that stops, after which somebody must manually press start again. The single most
valuable property of studying in a group (everyone rests at the same time, together) is
absent, and the schema fields to implement it are already sitting there unused.

### 4.2 XP is awarded to idle users, and the log says otherwise — **High**

**Verified in source.** Lines 50-64:

```js
const focusingCount = room.participants.filter((p) => p.status === "focusing").length;
const synergy = calculateSynergy(focusingCount);
const xpPerParticipant = baseXP + synergy.bonusXP;

for (const p of room.participants) {        // ← no status filter
  if (p.user && p.user._id && !p.user.isGuest) {
    await awardXP(p.user._id, xpPerParticipant, "room_focus_session");
```

`focusingCount` filters on `status === "focusing"`. The award loop does **not**. Everyone
in the array is paid, including `idle` and `away`.

The chat log then states (line 93):

> `+25 XP awarded to 3 active students`

…while having paid all 18 people in the array. The message is simply false.

Combined with §3.1 — where the array never empties — **a user can join a room, close the
tab, and earn XP indefinitely from a session they are not in.** That is the XP economy's
biggest hole, and it silently devalues the leaderboards this feature is meant to feed.

**Fix.** Filter the award loop on `p.status === "focusing"`, and derive status from
something verifiable (socket connected **and** a recent heartbeat), not from a
self-reported field the client sets.

### 4.3 The synergy multiplier is decorative — **High**

**Verified in source.** `calculateSynergy` returns a `multiplier` (1.0 / 1.2 / 1.35 / 1.5).
Grepping every use of it in the file:

- line 9-12 — defined
- line 93 — interpolated into the chat log as `(1.5x)`
- line 105 — sent to the client in the `room:timer-complete` payload

**It is never multiplied into anything.** XP is `baseXP + synergy.bonusXP` — `15 + 10 = 25`
for a 5-person room, not `15 × 1.5`. The UI announces "Squad Synergy (1.5x)" and pays a
flat bonus.

"Shared Room Goals & Co-Working Synergy Multipliers" is advertised on the landing page
comparison table. **Judgement:** either apply the multiplier
(`Math.round(baseXP * synergy.multiplier) + synergy.bonusXP`) or stop displaying it.
Right now the product makes a specific numeric claim it does not honour.

### 4.4 Timers are in-process — this conflicts with the scalability work — **High**

**Verified in source.** `activeTimers` (line 6) is a module-level `Map` holding
`setInterval` handles.

`IMPLEMENTATION_SCALE.md` documents Redis pub/sub adapters so Socket.IO can run
multi-instance. The room timer defeats that:

- `io.to(roomId).emit(...)` **does** cross instances via the Redis adapter — ticks reach
  everyone.
- `activeTimers` **does not**. A user who joins on instance B calls `getTimerState(roomId)`
  (`roomManager.js:40`), gets `null`, and receives **no timer sync** — they see a dead
  clock while everyone else counts down.
- Worse, if `room:start-timer` is handled by instance B while A already runs that room,
  a **second interval** starts. Both tick, both emit, and both run the completion block —
  **double XP, double `totalSessions`, double goal progress.**

This is not hypothetical at >1 instance, which is the deployment target the scalability
work exists for.

**Fix.** Do not keep a per-second interval per room in process memory. Store
`{ deadline, mode, isActive }` in Redis keyed by room, use a Redis lock so exactly one
instance owns the tick, and have clients count down locally against `deadline` — with a
resync every ~15s rather than every second.

That also fixes §4.5 and §4.6 as a side effect.

### 4.5 One socket emit per room per second — **Medium**

**Verified in source.** Line 152 emits `room:timer-sync` to the whole room every tick.
With the Redis adapter that is one pub/sub message per room per second, plus one frame per
participant. A thousand concurrent rooms is a thousand messages a second carrying a number
the client could compute itself.

Broadcasting a deadline once and letting clients count down locally reduces this by
roughly 15-60×, and is also more accurate — see §4.6.

### 4.6 Timer drift — **Medium**

`state.timeLeft -= 1` once per `setInterval(…, 1000)`. Node's timers are not precise under
load; over 25 minutes the room clock drifts from wall-clock, and two users who joined at
different times can see different values. Deriving `timeLeft` from a stored `deadline`
timestamp removes drift entirely.

### 4.7 Sequential `await` inside the tick callback — **Medium**

Lines 58-64 loop `await awardXP(...)` per participant, inside the interval callback. For a
100-person room that is 100 sequential round trips in a callback expected to finish within
a second, with a second XP loop (lines 75-80) when the goal completes. Batch into one bulk
operation.

### 4.8 Closing a room does not stop its timer — **Medium**

`closeRoom` (`roomController.js:100-117`) sets `status = "closed"` but never calls into
`timerEngine`. The interval keeps running, keeps emitting, and keeps awarding XP to a
closed room's participant list — which, per §3.1, still contains everyone who ever joined.

---

## 5. UX gaps against the use case

**Judgement**, informed by the source.

### 5.1 Room discovery is ordered wrong

`getRooms` sorts `{ createdAt: -1 }` (`roomController.js:25`) — newest first. For a
"join a room and study" flow, the useful order is **most alive**: rooms with people
currently focusing, close to your stream, not yet full. A freshly created empty room
outranking one with 8 people focusing is exactly backwards for use case 1.

Also no pagination and no `.lean()`, with two `populate()` calls — every room and every
participant on every lobby load.

### 5.2 Status is self-reported and invisible to verify

`participants[].status` is set by whatever the client emits (`room:status-update`,
line 91). Nothing corroborates it. For social pressure to work, status has to mean
something — tie it to timer state and a heartbeat, and expire to `away` without one.

### 5.3 There is no reason to pick one room over another

Room cards show name, description, participant count. Nothing about *how this room
studies* — its focus length, its goal progress, whether a session is running now or
starts in 4 minutes. "Focusing now · 18 min left · 3/5 focusing · goal 40%" would let
someone choose a room to sit down in.

### 5.4 Joining mid-session has no ramp

A user joining 3 minutes into a 25-minute block lands in a room already counting down,
with no indication of when the break comes. Show "break in 22:14" prominently.

### 5.5 Empty rooms have no recovery

If the last participant leaves, the room stays `waiting` forever and still lists. No
auto-close, no "nobody here — start a session and we'll surface you in the lobby" state.

---

## 6. Suggested order of work

**Phase 1 — stop the bleeding (backend only, ships independently of §2).**
1. §3.1 disconnect handler — participants must leave when they leave.
2. §3.2 host/membership guards on all room events.
3. §4.2 filter XP to actually-focusing participants.
4. §3.3 private-room visibility.
5. §4.8 stop timers on close.

These are small, self-contained, and every one of them is live today.

**Phase 2 — make the timer trustworthy.**
6. §4.4 move timer state to Redis with a single-owner lock; clients count down from a
   deadline (fixes §4.5, §4.6 too).
7. §4.1 implement the break phase and honour `timerConfig` / `autoStart`.
8. §4.3 decide the synergy multiplier: apply it or remove it.
9. §3.4/§3.5 atomic participant updates and capacity enforcement.

**Phase 3 — resolve the structure.**
10. Make the §2.6 call.
11. Under Option A: port `GroupTimerPanel`, `RoomGoalWidget`, `RoomLeaderboardPanel` to
    canvas dock panels; fix `ActiveRoomWidget`/`UniversalBottomNav` to open a panel
    instead of navigating; delete the shell and the 4 orphan files.
12. §5.1 rank the lobby by liveness; add pagination and `.lean()`.

**Phase 4 — the use case polish.** §5.2 through §5.5.

---

## 7. Tests worth adding

**Correction to an earlier draft of this doc:** I first wrote that nothing covers the
server logic. That was too broad. `backend/tests/room.test.js` has 6 tests over the REST
controller (create, list, close, goal validation, leaderboard) and `roomCommunity.test.js`
covers the chat channels.

What is accurate is narrower and still the point: **neither file touches
`sockets/roomManager.js` or `sockets/timerEngine.js`.** There are no socket-layer tests at
all, which is exactly where §3.1, §3.2, §3.4, §3.5 and the whole of §4 live. §3.3 sits in a
controller that *is* partly tested — `getRooms` has a test — but no test passes
`?visibility=private`, so the leak goes unnoticed.

- **Disconnect removes the participant** — would have caught §3.1, the worst bug here.
- **A non-host cannot start/pause/reset a timer** — §3.2.
- **XP goes only to `focusing` participants** — §4.2, and asserting the chat-log count
  equals the number actually paid would have caught the false message.
- **`?visibility=private` does not leak rooms** — §3.3.
- **Two instances do not double-award** — integration test for §4.4.
- **A route test that asserts `/rooms/:id` renders the room** — the class of test missing
  in §2. The same gap let 886 dashboard lines go unreachable
  (`DASHBOARD_UI_UX_REVIEW.md` §2.2): component tests that mount an element directly can
  never tell you the route reaches it.

---

## 8. What I did not check

- **Runtime behaviour.** No backend run, so §3 and §4 are source review. §2 is the
  exception — proven by test.
- **`useRoomStore.ts` (990 lines) in depth.** I mapped its ~25 socket handlers but did not
  audit reconnection, listener cleanup, or duplicate-registration on rejoin. Given
  `joinRoom` registers ~15 `socket.on` handlers (lines 402-596), **leaked listeners on
  repeated joins are worth checking** — I did not confirm either way.
- **`RoomMessage` growth.** Every tick-complete writes a `pomodoro-logs` row; no retention
  policy reviewed.
- **Load.** No measurement of how many concurrent rooms the current design sustains.
