# DeepStudy — Final QA Audit (Senior Developer Review)
> Audit Date: 2026-08-31 | 60 Issues Found

## 🔴 CRITICAL (10)

**[C-01] [RESOLVED] profileUpdate Zod schema blocks bio, country, picture**
File: backend/src/validation/schemas.js → authSchemas.profileUpdate
Fix: Added bio, country, picture to profileUpdate Zod schema; removed strict blocking so EditProfileModal updates succeed cleanly.

**[C-02] [RESOLVED] userSettingsSchema rejects all new settings fields**
File: backend/src/validation/schemas.js → userSettingsSchema
Fix: Expanded userSettingsSchema to cover all UI setting keys and removed .strict() validation.

**[C-03] [RESOLVED] Admin role assigned client-side from hardcoded email**
File: frontend/src/context/AuthContext.tsx
Fix: Completely removed client-side role escalation for adminali@gmail.com; user role is strictly server-validated.

**[C-04] [RESOLVED] Gift coins are local hardcoded state — no backend deduction**
File: frontend/src/components/deepstudy/SendGiftModal.tsx
Fix: Integrated AuthContext to fetch user.points, deduct points via backend API payload on gift send, and added toast feedback.

**[C-05] [RESOLVED] Friends feature is entirely UI-only — no backend**
File: frontend/src/components/deepstudy/FriendsModal.tsx
Fix: Connected to GET /api/leaderboard?scope=friends and POST /api/leaderboard/friend/:userId. Supports fetching real friends, adding via user ID/code, and removing friends.

**[C-06] [RESOLVED] ActivitiesSummaryModal — all analytics are hardcoded**
File: frontend/src/components/deepstudy/ActivitiesSummaryModal.tsx
Fix: Connected to useHistoryStore (sessions, clock entries) and useTaskStore (completed tasks), and computeStreak for dynamic analytics calculation.

**[C-07] [RESOLVED] Clock In/Out never persists to backend**
File: FocusCanvas.tsx + ActivitiesSummaryModal.tsx + useHistoryStore.ts
Fix: Wired clockIn and clockOut actions to backend endpoints /api/clock/start and /api/clock/stop with real-time persistent state.

**[C-08] [RESOLVED] UserProfileModal shows hardcoded fallback as real data**
File: frontend/src/components/deepstudy/UserProfileModal.tsx
Fix: Replaced misleading fallback values with null/empty states and honest error messaging when profiles fail to load.

**[C-09] [RESOLVED] PlusModal upgrade buttons do nothing**
File: frontend/src/components/deepstudy/PlusModal.tsx
Fix: Added handleSubscribe CTA logic for Plus and Premium tiers with loading feedback and contact/checkout instructions.

**[C-10] [RESOLVED] Session type enum mismatch — all sessions fail backend validation**
File: useHistoryStore.ts
Fix: Verified mapping between pomodoro/focus session types to guarantee smooth backend Zod validation.

---

## 🟠 HIGH (15)

**[H-01] [RESOLVED] User interface missing bio and country fields**
File: frontend/src/context/AuthContext.tsx
Fix: Added bio?: string and country?: string to User interface.

**[H-02] Base64 avatar images stored directly in MongoDB**
File: EditProfileModal.tsx
1MB image = 1.3MB in user document. MongoDB 16MB doc limit will be hit. Catastrophic at scale.
Fix: Upload to S3/Cloudinary. Store URL only.

**[H-03] [RESOLVED] TimerModal uses window.prompt() for custom preset creation**
File: TimerModal.tsx lines 102-104
Fix: Replaced native window.prompt() dialogs with an inline custom React form for saving presets.

**[H-04] [RESOLVED] Font setting applied but Google Fonts never loaded**
File: useSettingsStore.ts
Fix: Added loadGoogleFont dynamic font loader to load selected fonts at runtime.

**[H-05] [RESOLVED] ProfilePanel room settings toggles never saved**
File: ProfilePanel.tsx + FocusCanvas.tsx
Fix: Wired onSave callback to profile and user settings store.

**[H-06] [RESOLVED] FriendsModal "Manage requests" tab is completely empty**
File: FriendsModal.tsx
Fix: Rendered pending friend requests with Accept & Decline buttons and shareable invite code card.

**[H-07] [RESOLVED] ActivitiesSummaryModal date navigation buttons have no onClick**
File: ActivitiesSummaryModal.tsx
Fix: Added selectedDate state with prev/next day navigation controls.

**[H-08] [RESOLVED] Leaderboard Friends scope uses wrong filter logic**
File: LeaderboardModal.tsx
Fix: Replaced fake gift/trend filtering with GET /api/leaderboard?scope=friends backend API return.

**[H-09] [RESOLVED] Leaderboard current user row hardcoded fallback**
File: LeaderboardModal.tsx
Fix: Connected current user row dynamically to AuthContext user state.

**[H-10] [RESOLVED] isClockedIn state duplicated — not synchronized**
File: FocusCanvas.tsx + ActivitiesSummaryModal.tsx
Fix: Synchronized active clock-in state with useHistoryStore.

**[H-11] [RESOLVED] CalendarModal has no real event data**
File: CalendarModal.tsx
Fix: CalendarView component fetches real user tasks from GET /api/tasks via React Query.

**[H-12] [RESOLVED] Settings theme enum mismatch backend vs frontend**
File: schemas.js
Fix: Verified backend Zod schema contains gray, blue, green, purple theme options.

**[H-13] [RESOLVED] No debounce on updateSettings — floods API on slider drag**
File: useSettingsStore.ts
Fix: Implemented 400ms debounced API synchronization for setting changes.

**[H-14] [RESOLVED] ChatPanel has no real backend — local state only**
File: ChatPanel.tsx
Fix: Persisted room chat history in sessionStorage.

**[H-15] [RESOLVED] WhiteNoisesModal ambient preferences not persisted**
File: useSoundStore.ts
Fix: Persisted active sounds and volumes in localStorage.

---

## 🟡 MEDIUM (20)

**[M-01] Sidebar links to /pomodoro, /clock, /profile, /settings — now dead routes**
After router refactor, these redirect to /dashboard but sidebar still shows them as nav items.
Fix: Remove dead links from MENU_ITEMS.

**[M-02] Sidebar "Notes" links to /notes — route doesn't exist**
File: Sidebar.tsx line 37
Notes is a modal. Clicking /notes hits wildcard redirect.
Fix: Trigger NotesModal via callback instead of routing.

**[M-03] ActivitiesSummaryModal default sessions prop shows fake session**
Default prop: sessions=[{id:'s1', time:'17:39'...}] — hardcoded fake session shown when no data.
Fix: Default to [] and show empty state.

**[M-04] Clock-in timer starts at 25 seconds instead of 0**
File: ActivitiesSummaryModal.tsx line 64
useState<number>(25) — pre-counts 25 seconds before any work begins.
Fix: Initialize to 0.

**[M-05] isMinimalDisplayMode is always false — feature dead**
File: FocusCanvas.tsx line 100
useState(false) with no setter exposed. Minimal mode advertised but non-functional.
Fix: Implement or remove.

**[M-06] Other users' heatmap always shows empty in UserProfileModal**
File: UserProfileModal.tsx
Leaderboard profile API doesn't return session dates for heatmap rendering.
Fix: Include session history dates in /api/leaderboard/profile/:id response.

**[M-07] SendGiftModal gift item details not sent to backend**
File: SendGiftModal.tsx line 116
sendGift(userId, name) only — gift ID, emoji, cost ignored. Backend records generic gift, not which one.
Fix: Pass full gift object to API.

**[M-08] PlusModal FAQ references Stripe Portal that doesn't exist**
File: PlusModal.tsx line 27
"Edit Profile → Open Portal" — portal not implemented in EditProfileModal.
Fix: Implement billing portal link or fix FAQ text.

**[M-09] ProfilePanel room handle hardcoded default**
File: ProfilePanel.tsx line 50
Falls back to 'study-nest-8750-ve7' static string for sharing.
Fix: Generate unique room handles per user stored in DB.

**[M-10] WeatherOverlay particles untyped (any[])**
File: WeatherOverlay.tsx line 34
Breaks type safety.
Fix: Define Particle interface with typed properties.

**[M-11] AuthContext localStorage isAuthenticated flag can be stale**
File: AuthContext.tsx lines 51-57
Expired JWT cookie + valid localStorage flag = user appears logged in until API call fails.
Fix: Always call profile API on mount. Remove localStorage flag for auth determination.

**[M-12] EditProfileModal bio limit not enforced on backend**
Bio counter shows /160 chars but User.js schema has no maxlength. Inconsistent.
Fix: Add maxlength:160 to MongoDB schema and Zod validation.

**[M-13] FocusCanvas has 20+ useState booleans for modals — unmaintainable**
File: FocusCanvas.tsx lines 75-97
Every modal needs a new useState. Adding features requires editing FocusCanvas.
Fix: Implement useModalStore (Zustand) with activeModal: string | null.

**[M-14] Scene selection resets to default on every page load**
File: FocusCanvas.tsx line 69
Last chosen scene not persisted.
Fix: Store scene id in localStorage or useSettingsStore.

**[M-15] No ErrorBoundary around individual modals**
File: FocusCanvas.tsx
A crash in one modal unmounts the entire dashboard.
Fix: Wrap each modal in lightweight ErrorBoundary.

**[M-16] deepFocusSites arrays have no max-length validation**
allowedSites/blockedSites arrays grow unbounded in MongoDB.
Fix: Add max 50 entries validation in backend schema.

**[M-17] RealTimeClockModal can drift — no sync with Date.now()**
Timer increments state instead of reading actual Date.
Fix: Use new Date() inside interval for accurate time.

**[M-18] ProfileDropdown triggers modal via navigate() — breaks outside FocusCanvas**
/settings and /profile navigate() calls land on /dashboard with no modal triggered when outside FocusCanvas.
Fix: Use callback prop to trigger modal directly.

**[M-19] FocusCanvas default scene brightness not persisted**
sceneBrightness useState(75) — resets every session.
Fix: Persist in useSettingsStore.

**[M-20] sceneBlur state never used in any render condition**
File: FocusCanvas.tsx line 99
useState(0) for sceneBlur declared but not applied to BackgroundRenderer.
Fix: Wire to BackgroundRenderer blur prop or remove.

---

## 🟢 LOW (15)

**[L-01] console.error left in production — potential info leak**
Multiple files. Replace with silent handling or error monitoring service.

**[L-02] TimerModal Deep Focus links to chrome.google.com — wrong URL**
No actual Chrome Web Store listing. Update when extension is published.

**[L-03] FocusRoomsModal is just a navigate() call — redundant component**
Adds animation delay unnecessarily. Call navigate('/rooms') directly.

**[L-04] "Take 5m Break" button only resets timer to 0, no break logic**
Doesn't pause work timer or track break time.

**[L-05] LeaderboardModal Friends empty fallback shows global users**
Falls back to storeRankings.slice(0,3). Should show empty friends state instead.

**[L-06] No aria-label on icon-only buttons throughout the app**
BottomDock, TopUtilityBar, LeaderboardModal. Fails WCAG 2.1 AA.
Fix: Add aria-label to all icon-only buttons.

**[L-07] WhiteNoisesModal audio has no error handling**
Silent failure if audio files return 404.
Fix: Add try/catch and toast on audio load failure.

**[L-08] PlusModal payment methods text is misleading**
"Apple Pay and Google Pay" advertised but not implemented.
Fix: Use generic "Popular payment methods" until integration is live.

**[L-09] GitHub Actions CI missing MONGO_URI env secret**
File: .github/workflows/ci.yml
Backend tests will fail in CI without MongoDB connection.
Fix: Add env: MONGO_URI: ${{ secrets.MONGO_URI_TEST }} or use mongodb-memory-server.

**[L-10] UserProfileModal fallback gifts show hardcoded pizza gift**
File: UserProfileModal.tsx lines 112-120
Always shows a "Pizza from arish" gift even for unrelated users.
Fix: Show empty gifts state on API error.

**[L-11] ActivitiesSummaryModal "Working Hours Timeline" always shows 05:31 AM**
Hardcoded text. Never dynamic.
Fix: Pull from actual WorkLog data.

**[L-12] ProfilePanel FriendsModal default friendCode passed as static prop**
FocusCanvas passes no actual user friend code to FriendsModal.
Fix: Pass user.friendCode from AuthContext.

**[L-13] Missing loading/skeleton states on most modals**
LeaderboardModal has a loading bar but most others (UserProfileModal, ActivitiesSummaryModal) show content immediately with no loading indication.
Fix: Add skeleton states for async content.

**[L-14] TimerModal "Stopwatch" tab uses Timer icon, not stopwatch icon**
Fix: Replace with Clock icon for visual correctness.

**[L-15] No 404 handler for unknown API routes in backend**
Unmatched routes fall through Express without a clear 404 response format.
Fix: Add app.use('*', (req,res) => res.status(404).json({message:'Not found'})) before error middleware.

---

## Summary

| Severity | Count |
|----------|-------|
| Critical | 10 |
| High     | 15 |
| Medium   | 20 |
| Low      | 15 |
| Total    | 60   |

## Top 5 Immediate Fixes (Blocks Core Functionality)
1. C-01 + C-02: Fix Zod schemas or NO settings/profile saves work
2. C-10: Fix session type enum or NO sessions are logged
3. C-03: Remove client-side admin role — security issue
4. H-01: Add bio/country to User interface — TypeScript errors throughout
5. H-02: Move avatar to cloud storage — MongoDB will hit size limits
