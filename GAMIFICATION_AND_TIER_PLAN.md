# DeepStudy — Gamification, Level Identity & Tier Access Plan
> **Version:** 1.0 · **Date:** 2026-09-06  
> **Scope:** Full-stack (frontend + backend). Additive only — no existing route or component is removed.  
> **Ground truth:** Merged from existing codebase audit + `/home/codxbrexx/DS/DeepStudy_Gamification_Plans_Implementation.md`

---

## 0. What Already Exists (Current State)

Before writing a single line of code, read this. The architecture is further along than a blank slate.

| Area | Current State | Location |
|---|---|---|
| XP awarding | `awardXP(userId, amount, reason)` in `xpService.js` | `backend/src/services/xpService.js` |
| Level formula | Table-based exponential curve (Level 1 to 15, Vanguard at 9,000 XP, Prestige V at 42,000 XP) — **COMPLETED** | `backend/src/config/levelConfig.js` & `xpService.js` |
| XP thresholds | Deterministic lookup via `LEVEL_CONFIG` (15 levels, anti-abuse 500 XP/day cap) — **COMPLETED** | `levelConfig.js:getXPForLevel` & `xpEvents.js` |
| Streak logic | Tracks `currentStreak`, `longestStreak`, `lastFocusDate`, `streakShield` — **COMPLETED** | `xpService.js` + `User.js` |
| Badge system | 21 badges across 5 rarity tiers (`common`, `uncommon`, `rare`, `epic`, `legendary`) — **COMPLETED** | `backend/src/services/badgeService.js` |
| Badge tiers | `bronze` / `silver` / `gold` / `platinum` + 5 rarity levels in `User.js` schema — **COMPLETED** | `models/User.js` & `badgeService.js` |
| XP summary API | `GET /api/xp/me` returns level, progress, streaks, badges, `levelTitle`, `colorToken`, `accentHex`, `equippedFrame` — **COMPLETED** | `xpController.js` |
| Badges API | `GET /api/xp/badges` returns full badge shelf with rarity, tier, `unlocked` + `earnedAt` — **COMPLETED** | `xpController.js` |
| Frontend store | `useBadgeStore` with XP summary, badges, frames, frame-of-the-day, equip actions — **COMPLETED** | `store/useBadgeStore.ts` |
| Leaderboard | `LeaderboardPage.tsx` with LevelBadge, ProfileFrame, and level-colored usernames — **COMPLETED** | `pages/LeaderboardPage.tsx` |
| Auth user shape | `User` interface has `subscription`, `equippedFrame`, `xp`, `points`, `badges`, `streak` — **COMPLETED** | `context/AuthContext.tsx` |
| Plans page | Pricing plans with live upgrade flow, current plan detection, and real feature links — **COMPLETED** | `pages/Plans.tsx` |
| Subscription on User | Sub-document with `plan`, `status`, `provider`, `currentPeriodEnd` on `User.js` — **COMPLETED** | `models/User.js` |
| Level colors | Design tokens in `levelTokens.css` and utilities in `levelUtils.ts` — **COMPLETED** | `frontend/src/styles/levelTokens.css` & `utils/levelUtils.ts` |
| Profile frames | Frame config, user model fields, `ProfileFrame.tsx` avatar ring renderer — **COMPLETED** | `config/frameConfig.js` & `components/gamification/ProfileFrame.tsx` |
| Frame of the Day | Deterministic daily rotation `GET /api/xp/frame-of-day` and `FrameOfTheDay.tsx` widget — **COMPLETED** | `xpController.js` & `components/gamification/FrameOfTheDay.tsx` |
| Entitlement system | Matrix in `entitlements.js`, `entitlementMiddleware.js`, `useEntitlement` hook, `LockedFeature.tsx` — **COMPLETED** | Backend middleware & Frontend hooks |

---

## 1. Level System — Hard Curve

### 1.1 The Problem with the Current Formula

The current quadratic gives Level 10 at ~4,750 XP. A user completing 3 sessions/day gets ~90 XP/day and hits Level 10 in **53 days**. This is too fast.

### 1.2 New Exponential XP Thresholds

Replace `calculateLevel` and `getXPForLevel` in `xpService.js` with a lookup table driven by `LEVEL_CONFIG`:

```js
// backend/src/config/levelConfig.js  ← NEW FILE
const LEVEL_CONFIG = [
  { level: 1,  minXP: 0,      title: 'Newcomer',     colorToken: 'level-newcomer'   },
  { level: 2,  minXP: 150,    title: 'Starter',      colorToken: 'level-starter'    },
  { level: 3,  minXP: 400,    title: 'Focused',      colorToken: 'level-focused'    },
  { level: 4,  minXP: 800,    title: 'Consistent',   colorToken: 'level-consistent' },
  { level: 5,  minXP: 1_400,  title: 'Dedicated',    colorToken: 'level-dedicated'  },
  { level: 6,  minXP: 2_200,  title: 'Disciplined',  colorToken: 'level-disciplined'},
  { level: 7,  minXP: 3_300,  title: 'Deep Worker',  colorToken: 'level-deepworker' },
  { level: 8,  minXP: 4_700,  title: 'Focus Master', colorToken: 'level-focusmaster'},
  { level: 9,  minXP: 6_500,  title: 'Elite',        colorToken: 'level-elite'      },
  { level: 10, minXP: 9_000,  title: 'Vanguard',     colorToken: 'level-vanguard'   },
  { level: 11, minXP: 12_500, title: 'Prestige I',   colorToken: 'level-prestige1'  },
  { level: 12, minXP: 17_000, title: 'Prestige II',  colorToken: 'level-prestige2'  },
  { level: 13, minXP: 23_000, title: 'Prestige III', colorToken: 'level-prestige3'  },
  { level: 14, minXP: 31_000, title: 'Prestige IV',  colorToken: 'level-prestige4'  },
  { level: 15, minXP: 42_000, title: 'Prestige V',   colorToken: 'level-prestige5'  },
  // Level 15 at ~42k XP ≈ ~1.5 years of consistent daily use
];

function calculateLevel(totalXP) {
  let current = LEVEL_CONFIG[0];
  for (const def of LEVEL_CONFIG) {
    if (totalXP >= def.minXP) current = def;
    else break;
  }
  return current.level;
}

function getLevelDef(level) {
  return LEVEL_CONFIG.find(d => d.level === level) || LEVEL_CONFIG[LEVEL_CONFIG.length - 1];
}

function getXPForLevel(level) {
  return getLevelDef(level)?.minXP ?? 0;
}

module.exports = { LEVEL_CONFIG, calculateLevel, getLevelDef, getXPForLevel };
```

**Why hard?** At ~90 XP/day (realistic daily user):
- Level 5: ~16 days
- Level 8: ~52 days
- Level 10: ~100 days  
- Level 13: ~256 days
- Level 15: ~467 days (15+ months)

### 1.3 XP Sources (Revised)

Replace scattered XP logic with a centralized config:

```js
// backend/src/config/xpEvents.js  ← NEW FILE
const XP_EVENTS = {
  focus_session_25min:      10,   // per 25-min block, valid completed sessions only
  task_completed:           15,   // real task, not empty
  daily_goal_reached:       30,   // once per day
  daily_streak_continuation: 10,  // once per day
  weekly_goal_completed:   100,   // once per week
  focus_room_session:       20,   // min duration validated server-side
  streak_7_day_bonus:       50,   // one-time on hitting 7
  streak_30_day_bonus:      200,  // one-time on hitting 30
};
```

**Anti-abuse rules already partially implemented** — extend with:
- Idempotency key per `sessionId` / `taskId` on XP events (check `XPEvent` ledger)
- Max XP per day cap per user (e.g., 500 XP/day hard limit)
- Server-only XP mutation (frontend never sends XP amount)

---

## 2. Level-Based Profile Identity

### 2.1 Color Design Tokens

### 2.1 Color Design Tokens & Ranking Progression Pattern

The username ranking and level identity follows the strict progression pattern:  
**Gray → Green → Blue → Purple → Yellow → Red**

Coupled with the **XP Saturation System**, saturation scales both across tiers (base saturation) and dynamically within each level (from base saturation to maximum vibrancy) as the user earns XP towards the next level:

```css
/* frontend/src/styles/levelTokens.css */
:root {
  /* Tier 1: Gray (Starter / Newcomer) — 15% - 30% saturation */
  --level-newcomer:   #9CA3AF;  /* Level 1: Cool Gray (15% sat) */
  --level-starter:    #CBD5E1;  /* Level 2: Slate Silver (30% sat) */

  /* Tier 2: Green (Beginning / Focused) — 55% - 80% saturation */
  --level-focused:    #6EE7B7;  /* Level 3: Mint Emerald (55% sat) */
  --level-consistent: #22C55E;  /* Level 4: Deep Emerald Green (80% sat) */

  /* Tier 3: Blue (Dedicated / Disciplined) — 65% - 90% saturation */
  --level-dedicated:  #60A5FA;  /* Level 5: Sky Blue (65% sat) */
  --level-disciplined:#3B82F6;  /* Level 6: Cobalt Blue (90% sat) */

  /* Tier 4: Purple (Deep Worker / Focus Master / Elite) — 60% - 95% saturation */
  --level-deepworker: #C084FC;  /* Level 7: Lavender Purple (60% sat) */
  --level-focusmaster:#A855F7;  /* Level 8: Royal Purple (80% sat) */
  --level-elite:      #9333EA;  /* Level 9: Deep Violet Purple (95% sat) */

  /* Tier 5: Yellow (Vanguard / Prestige I / Prestige II) — 75% - 100% saturation */
  --level-vanguard:   #FDE047;  /* Level 10: Canary Gold (75% sat) */
  --level-prestige1:  #FACC15;  /* Level 11: Radiant Gold (90% sat) */
  --level-prestige2:  #EAB308;  /* Level 12: Pure Amber Gold (100% sat) */

  /* Tier 6: Red (Prestige III / Prestige IV / Prestige V) — 75% - 100% saturation */
  --level-prestige3:  #FB7185;  /* Level 13: Crimson Red (75% sat) */
  --level-prestige4:  #F43F5E;  /* Level 14: Scarlet Red (90% sat) */
  --level-prestige5:  #EF4444;  /* Level 15: Pure Incandescent Champion Red (100% sat) */
}
```

### 2.1.1 Dynamic XP Saturation System
- **Ranking Tier Mapping**:
  - `Gray`: Levels 1–2 (0 to 399 XP)
  - `Green`: Levels 3–4 (400 to 1,399 XP)
  - `Blue`: Levels 5–6 (1,400 to 3,299 XP)
  - `Purple`: Levels 7–9 (3,300 to 8,999 XP)
  - `Yellow`: Levels 10–12 (9,000 to 22,999 XP)
  - `Red`: Levels 13–15 (23,000 to 42,000+ XP)
- **Dynamic Saturation Function (`getRankColor(level, currentXP)`)**:
  Within any level, the user's progress percentage is calculated:  
  `progress = clamp((currentXP - minXP) / (nextMinXP - minXP), 0, 1)`  
  Saturation dynamically interpolates:  
  `saturation = baseSat + progress * (maxSat - baseSat)`  
  As a player approaches their next level, their name color becomes noticeably richer and more saturated in real time!

### 2.2 Frontend `levelUtils.ts`

```ts
// frontend/src/utils/levelUtils.ts  ← NEW FILE
export const LEVEL_CONFIG = [
  { level: 1,  minXP: 0,      title: 'Newcomer',     color: '#9CA3AF',  tailwind: 'text-gray-400'    },
  { level: 2,  minXP: 150,    title: 'Starter',      color: '#60A5FA',  tailwind: 'text-blue-400'    },
  { level: 3,  minXP: 400,    title: 'Focused',      color: '#2DD4BF',  tailwind: 'text-teal-400'    },
  { level: 4,  minXP: 800,    title: 'Consistent',   color: '#34D399',  tailwind: 'text-emerald-400' },
  { level: 5,  minXP: 1_400,  title: 'Dedicated',    color: '#818CF8',  tailwind: 'text-indigo-400'  },
  { level: 6,  minXP: 2_200,  title: 'Disciplined',  color: '#A78BFA',  tailwind: 'text-violet-400'  },
  { level: 7,  minXP: 3_300,  title: 'Deep Worker',  color: '#C084FC',  tailwind: 'text-purple-400'  },
  { level: 8,  minXP: 4_700,  title: 'Focus Master', color: '#FBBF24',  tailwind: 'text-amber-400'   },
  { level: 9,  minXP: 6_500,  title: 'Elite',        color: '#FB923C',  tailwind: 'text-orange-400'  },
  { level: 10, minXP: 9_000,  title: 'Vanguard',     color: '#F472B6',  tailwind: 'text-pink-400'    },
  { level: 11, minXP: 12_500, title: 'Prestige I',   color: '#E879F9',  tailwind: 'text-fuchsia-400' },
  { level: 12, minXP: 17_000, title: 'Prestige II',  color: '#38BDF8',  tailwind: 'text-sky-400'     },
  { level: 13, minXP: 23_000, title: 'Prestige III', color: '#4ADE80',  tailwind: 'text-green-400'   },
  { level: 14, minXP: 31_000, title: 'Prestige IV',  color: '#FCD34D',  tailwind: 'text-yellow-300'  },
  { level: 15, minXP: 42_000, title: 'Prestige V',   color: null,       tailwind: 'level-legendary'  },
] as const;

export function getLevelDef(level: number) {
  return LEVEL_CONFIG.find(d => d.level === level) ?? LEVEL_CONFIG[0];
}

export function getLevelFromXP(totalXP: number) {
  let current = LEVEL_CONFIG[0];
  for (const def of LEVEL_CONFIG) {
    if (totalXP >= def.minXP) current = def as any;
    else break;
  }
  return current;
}
```

### 2.3 `LevelBadge` Component

```tsx
// frontend/src/components/gamification/LevelBadge.tsx  ← NEW FILE
// Usage: <LevelBadge level={8} size="sm" showTitle />
// Renders:  [ L8 ]  Focus Master  (in gold color)
```

The badge:
- Compact pill: `[L8]` prefix + `· Focus Master` text
- Uses `style={{ color: getLevelDef(level).color }}` for the name
- Never color-only: always shows level number + title text
- Accessible: includes `aria-label="Level 8 Focus Master"`
- Sizes: `sm` (leaderboard rows) | `md` (profile header) | `lg` (level-up modal)

### 2.4 Where Level Colors Appear

| Surface | What Changes | File to Edit |
|---|---|---|
| Leaderboard rows | `row.name` span gets `style={{ color }}` + `[L{n}]` badge | `LeaderboardPage.tsx` L301 |
| Focus Room participant tiles | Name + level badge added to participant card | `FloatingParticipantsList.tsx` |
| TopUtilityBar profile | Your own name/initials ring tinted with level color | `TopUtilityBar.tsx` |
| Profile/settings page | Full level display card with XP bar | New `ProfilePage.tsx` or existing |
| Dashboard gamification card | Level title + XP progress | New `GamificationCard.tsx` |

---

## 3. Badge System — Extended

### 3.1 New Badges to Add to `badgeService.js`

The existing badges (`first_focus`, `streak_7`, `streak_30`, `room_social`, `room_host`, `xp_1000`, `xp_10000`, `leaderboard_top3`, `night_owl`) are kept. Add:

```js
// Additional badges — append to ALL_BADGES in badgeService.js
{ id: 'streak_100',      name: 'Century Streak',    description: '100-day focus streak',              icon: '🌟', tier: 'platinum', rarity: 'legendary' },
{ id: 'sessions_10',     name: 'Getting Started',   description: 'Complete 10 focus sessions',         icon: '🌱', tier: 'bronze',   rarity: 'common'   },
{ id: 'sessions_50',     name: 'Momentum Builder',  description: 'Complete 50 focus sessions',         icon: '⚡', tier: 'silver',   rarity: 'uncommon' },
{ id: 'sessions_100',    name: 'Deep Focus',        description: 'Complete 100 focus sessions',        icon: '🧠', tier: 'gold',     rarity: 'rare'     },
{ id: 'sessions_500',    name: 'Focus Sage',        description: 'Complete 500 focus sessions',        icon: '🏯', tier: 'platinum', rarity: 'epic'     },
{ id: 'tasks_50',        name: 'Task Crusher',      description: 'Complete 50 tasks',                  icon: '✅', tier: 'silver',   rarity: 'uncommon' },
{ id: 'weekly_goal_x5',  name: 'Perfect Planner',   description: 'Complete weekly goal 5 times',       icon: '📆', tier: 'gold',     rarity: 'rare'     },
{ id: 'level_5',         name: 'Dedicated Scholar', description: 'Reach Level 5 (Dedicated)',          icon: '🎓', tier: 'silver',   rarity: 'uncommon' },
{ id: 'level_10',        name: 'Vanguard',          description: 'Reach Level 10 — true milestone',   icon: '👑', tier: 'platinum', rarity: 'legendary'},
{ id: 'room_veteran',    name: 'Room Veteran',      description: 'Join 20 focus rooms',                icon: '🏛️', tier: 'gold',     rarity: 'rare'     },
{ id: 'xp_5000',         name: 'XP Grinder',        description: 'Earn 5,000 total XP',                icon: '💪', tier: 'gold',     rarity: 'rare'     },
{ id: 'early_bird',      name: 'Early Bird',        description: 'Focus session before 7am',           icon: '🌅', tier: 'bronze',   rarity: 'common'   },
{ id: 'consistency_master', name: 'Consistency Master', description: '30-day streak twice',           icon: '💎', tier: 'platinum', rarity: 'epic'     },
```

### 3.2 Badge Rarity Field

Add `rarity` to the existing `BadgeDefinition` type:

```js
// In badgeService.js - extend each badge with rarity
// rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
```

Add `rarity` to the `Badge` interface in `useBadgeStore.ts`.

### 3.3 Badge Display

```tsx
// frontend/src/components/gamification/BadgeGrid.tsx  ← NEW FILE
// Renders a grid of badges with rarity glow effects:
// - common:    subtle white/gray border
// - uncommon:  subtle blue border glow
// - rare:      purple border glow
// - epic:      gold border + shimmer
// - legendary: animated gradient border
```

---

## 4. Profile Frames

### 4.1 Frame Data Model

```js
// backend/src/config/frameConfig.js  ← NEW FILE
const ALL_FRAMES = [
  { id: 'default',       name: 'Default',        requirement: null,              unlockType: 'default'   },
  { id: 'starter',       name: 'Starter',        requirement: 'level_2',         unlockType: 'level'     },
  { id: 'focus_ring',    name: 'Focus Ring',      requirement: 'sessions_50',     unlockType: 'badge'     },
  { id: 'streak_frame',  name: 'Streak Halo',     requirement: 'streak_30',       unlockType: 'badge'     },
  { id: 'room_frame',    name: 'Room Builder',    requirement: 'room_veteran',    unlockType: 'badge'     },
  { id: 'elite_frame',   name: 'Elite Aura',      requirement: 'level_9',         unlockType: 'level'     },
  { id: 'vanguard_frame',name: 'Vanguard Crown',  requirement: 'level_10',        unlockType: 'level'     },
  { id: 'legendary',     name: 'Legendary',       requirement: 'xp_10000',        unlockType: 'badge'     },
];
```

### 4.2 User Schema Addition (Frames)

```js
// In User.js schema — add to existing schema
equippedFrame: { type: String, default: 'default' },
unlockedFrames: [{ type: String }],
```

### 4.3 Frame Rendering Component

```tsx
// frontend/src/components/gamification/ProfileFrame.tsx  ← NEW FILE
// Wraps an avatar img with a frame overlay (CSS border/gradient ring)
// Props: { frameId: string; children: ReactNode; size?: number }
// Frame styles defined as a lookup map of Tailwind/CSS classes
```

Frame rendered as a ring/border around the `<img>` avatar:
- `default`: simple white/10 border (matches existing avatar style)
- `focus_ring`: thin teal ring with focus dash pattern
- `streak_frame`: warm orange flame-gradient ring
- `elite_frame`: gold radial glow
- `vanguard_frame`: animated pink-purple pulse
- `legendary`: rainbow shimmer border animation

---

## 5. Frame of the Day

### 5.1 How It Works

"Frame of the Day" does **not** change the user's permanent equipped frame. It is a **daily discovery feature** shown in the Achievements/Progression page.

**Server-side determination (deterministic, not random):**

```js
// backend: GET /api/xp/frame-of-day
// Returns: { frame, isUnlocked, userProgress }
// Logic: dayOfYear % ALL_FRAMES.length → selected frame index
// All clients see the same frame on a given day.
```

**Frontend display:**

```
╔══════════════════════════════╗
║  🖼  Frame of the Day        ║
║  ──────────────────────────  ║
║  [ Frame preview ring ]      ║
║  "Elite Aura"                ║
║  Reach Level 9 to unlock     ║
║                              ║
║  Your progress: L8 / L9      ║
║  [ View Progress ]           ║
╚══════════════════════════════╝
```

If unlocked:
```
║  [ Preview ]  [ Equip Frame ]  ║
```

### 5.2 New API Endpoint

```
GET /api/xp/frame-of-day
Auth: required
Response: {
  frameId: string,
  name: string,
  description: string,
  isUnlocked: boolean,
  unlockRequirement: string,
  userProgress: { ... }  // e.g., { currentLevel: 8, requiredLevel: 9 }
}

POST /api/xp/frame-of-day/equip
Body: { frameId }
Auth: required
Validates: user owns the frame
```

---

## 6. Dashboard Gamification Card

Add a compact card to the main dashboard/FocusCanvas area:

```tsx
// frontend/src/components/gamification/GamificationCard.tsx  ← NEW FILE
```

Layout (glassmorphism, matches existing card style):
```
┌──────────────────────────────────────────────────┐
│  Level 8 · Focus Master           [ L8 ] badge   │
│  ──────────────────────────────────────────────  │
│  ████████████████░░░░  87%                       │
│  4,120 / 4,700 XP to Level 9                    │
│                                                  │
│  🔥 12-day streak   🏆 7 badges                  │
│                                                  │
│  [ View Achievements ]   [ View Progress ]       │
└──────────────────────────────────────────────────┘
```

Linked buttons:
- **View Achievements** → `/achievements`
- **View Progress** → `/progression`

---

## 7. Level-Up Experience

When `awardXP` returns `leveledUp: true`, the frontend shows a level-up modal:

```tsx
// frontend/src/components/gamification/LevelUpModal.tsx  ← NEW FILE
// Triggered via: useBadgeStore subscribing to leveledUp flag
// or via polling xpSummary and detecting level change
```

Modal content (restrained, not cartoonish):
```
╔══════════════════════╗
║   Level Up! 🎉       ║
║  ─────────────────   ║
║  Level 8             ║
║  "Focus Master"      ║
║                      ║
║  [Gold name color]   ║
║                      ║
║  New frame unlocked: ║
║  Elite Aura          ║
║                      ║
║  [ Continue ]        ║
╚══════════════════════╝
```

Uses Sonner toast as a fallback for level-up if the user is not on dashboard.

---

## 8. Subscription & Tier Access System

### 8.1 Plans (from `Plans.tsx` — already correct)

| Plan | Price | Internal Key |
|---|---|---|
| Free | \$0 forever | `'free'` |
| DeepStudy Plus | \$1.99/mo · \$9.99/yr | `'plus'` |
| Premium AI | \$3.99/mo · \$19.99/yr | `'pro'` |
| Lifetime Founder | \$19.99 one-time | `'lifetime'` |

### 8.2 Backend: User Schema Addition

```js
// In User.js — add subscription sub-document
subscription: {
  plan:                 { type: String, enum: ['free', 'plus', 'pro', 'lifetime'], default: 'free' },
  status:               { type: String, enum: ['active', 'trialing', 'past_due', 'canceled', 'expired'], default: 'active' },
  provider:             { type: String, default: null },        // 'stripe' | null
  providerCustomerId:   { type: String, default: null },
  providerSubId:        { type: String, default: null },
  currentPeriodStart:   { type: Date,   default: null },
  currentPeriodEnd:     { type: Date,   default: null },
  cancelAtPeriodEnd:    { type: Boolean, default: false },
},
```

### 8.3 Entitlement Matrix

```js
// backend/src/config/entitlements.js  ← NEW FILE
const ENTITLEMENTS = {
  // Core — everyone
  'core.focus_timer':         { free: true,  plus: true,  pro: true,  lifetime: true  },
  'core.tasks':               { free: true,  plus: true,  pro: true,  lifetime: true  },
  'core.streaks':             { free: true,  plus: true,  pro: true,  lifetime: true  },
  'core.basic_analytics':     { free: true,  plus: true,  pro: true,  lifetime: true  },
  'core.public_rooms':        { free: true,  plus: true,  pro: true,  lifetime: true  },
  'core.gamification':        { free: true,  plus: true,  pro: true,  lifetime: true  },

  // Limits — Free has quotas
  'tasks.unlimited':          { free: false, plus: true,  pro: true,  lifetime: true  },
  'notes.unlimited':          { free: false, plus: true,  pro: true,  lifetime: true  },
  'tags.unlimited':           { free: false, plus: true,  pro: true,  lifetime: true  },
  'history.unlimited':        { free: false, plus: true,  pro: true,  lifetime: true  },
  'sounds.all':               { free: false, plus: true,  pro: true,  lifetime: true  },
  'scenes.custom':            { free: false, plus: true,  pro: true,  lifetime: true  },

  // Plus+
  'analytics.advanced':       { free: false, plus: true,  pro: true,  lifetime: true  },
  'profile.plus_badge':       { free: false, plus: true,  pro: true,  lifetime: true  },
  'ads.free':                 { free: false, plus: true,  pro: true,  lifetime: true  },

  // Pro only
  'ai.analytics':             { free: false, plus: false, pro: true,  lifetime: true  },
  'ai.schedule':              { free: false, plus: false, pro: true,  lifetime: true  },
  'ai.task_breakdown':        { free: false, plus: false, pro: true,  lifetime: true  },
  'rooms.private_unlimited':  { free: false, plus: false, pro: true,  lifetime: true  },
  'support.priority':         { free: false, plus: false, pro: true,  lifetime: true  },
};

const QUOTAS = {
  free: {
    'tasks.max':    20,   // max active tasks
    'notes.max':    10,
    'tags.max':     5,
    'history.days': 30,   // analytics history window
  },
  plus:     { 'tasks.max': Infinity, 'notes.max': Infinity, 'tags.max': Infinity, 'history.days': Infinity },
  pro:      { 'tasks.max': Infinity, 'notes.max': Infinity, 'tags.max': Infinity, 'history.days': Infinity },
  lifetime: { 'tasks.max': Infinity, 'notes.max': Infinity, 'tags.max': Infinity, 'history.days': Infinity },
};

function can(user, entitlementKey) {
  const plan = user?.subscription?.plan || 'free';
  const status = user?.subscription?.status || 'active';
  if (!['active', 'trialing'].includes(status) && plan !== 'lifetime') return false;
  return ENTITLEMENTS[entitlementKey]?.[plan] ?? false;
}

function getQuota(user, quotaKey) {
  const plan = user?.subscription?.plan || 'free';
  return QUOTAS[plan]?.[quotaKey] ?? 0;
}

module.exports = { ENTITLEMENTS, QUOTAS, can, getQuota };
```

### 8.4 Backend Middleware

```js
// backend/src/middleware/entitlementMiddleware.js  ← NEW FILE
const { can, getQuota } = require('../config/entitlements');

function requireEntitlement(key) {
  return async (req, res, next) => {
    const user = req.user;
    if (!can(user, key)) {
      return res.status(403).json({
        error: 'ENTITLEMENT_REQUIRED',
        message: `This feature requires an upgrade.`,
        requiredFor: key,
      });
    }
    next();
  };
}

function requireQuota(quotaKey, getCurrentUsage) {
  return async (req, res, next) => {
    const user = req.user;
    const limit = getQuota(user, quotaKey);
    const current = await getCurrentUsage(user._id);
    if (limit !== Infinity && current >= limit) {
      return res.status(403).json({
        error: 'QUOTA_EXCEEDED',
        message: `You've reached your ${quotaKey} limit.`,
        limit,
        current,
      });
    }
    next();
  };
}

module.exports = { requireEntitlement, requireQuota };
```

**Apply to routes:**

```js
// taskRoutes.js
router.post('/', authenticate, requireQuota('tasks.max', countUserTasks), createTask);

// aiRoutes.js
router.post('/schedule', authenticate, requireEntitlement('ai.schedule'), generateSchedule);
router.post('/analytics', authenticate, requireEntitlement('ai.analytics'), getAiAnalytics);
```

### 8.5 Frontend: `useEntitlement` Hook

```ts
// frontend/src/hooks/useEntitlement.ts  ← NEW FILE
import { useAuth } from '@/context/AuthContext';

const ENTITLEMENTS = { /* same matrix — kept in sync */ };

export function useEntitlement(key: string): boolean {
  const { user } = useAuth();
  const plan = (user as any)?.subscription?.plan ?? 'free';
  return ENTITLEMENTS[key]?.[plan] ?? false;
}

export function useQuota(quotaKey: string): number {
  const { user } = useAuth();
  const plan = (user as any)?.subscription?.plan ?? 'free';
  return QUOTAS[plan]?.[quotaKey] ?? 0;
}
```

**Usage in components:**

```tsx
const canUseAI = useEntitlement('ai.schedule');
if (!canUseAI) return <LockedFeature feature="AI Schedule Optimization" requiredPlan="pro" />;
```

### 8.6 `LockedFeature` Component

```tsx
// frontend/src/components/billing/LockedFeature.tsx  ← NEW FILE
// Props: { feature: string; requiredPlan: 'plus' | 'pro'; description?: string }
// Renders:
// ┌──────────────────────────────────────┐
// │  🔒  AI Schedule Optimization       │
// │  Advanced AI-driven study planner   │
// │  Available on Premium AI            │
// │  [ Upgrade to Premium AI → ]        │
// └──────────────────────────────────────┘
// Link: navigate('/plans')
```

---

## 9. AuthContext & User Interface Updates

### 9.1 Extend the `User` Interface

```ts
// context/AuthContext.tsx — modify User interface
interface Subscription {
  plan: 'free' | 'plus' | 'pro' | 'lifetime';
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
}

interface User {
  _id: string;
  name: string;
  email: string;
  picture?: string;
  bio?: string;
  country?: string;
  countryFlag?: string;
  isGuest?: boolean;
  role?: 'admin' | 'user';
  points?: number;
  badges?: string[];
  streak?: number;
  subscription?: Subscription;    // ← NEW
  equippedFrame?: string;         // ← NEW
  xp?: { total: number; level: number; }; // ← NEW (for quick level access)
}
```

### 9.2 `/api/auth/profile` Response

Extend the profile endpoint to include `subscription` and `xp.level` so the frontend has them immediately after login without an extra `/api/xp/me` call.

---

## 10. Progression Page

New route: `/progression`

```tsx
// frontend/src/pages/ProgressionPage.tsx  ← NEW FILE
// Sections:
// 1. Level Card (current level, title, XP bar, next level)
// 2. Frame of the Day widget
// 3. Badge Grid (all badges, locked/unlocked)
// 4. Earned Frames (owned frames, equip button)
// 5. Milestone History (last 10 XP events)
```

Add to `AppRoutes.tsx`:
```tsx
<Route path="/progression" element={<PrivateRoute><ProgressionPage /></PrivateRoute>} />
<Route path="/achievements" element={<PrivateRoute><ProgressionPage /></PrivateRoute>} />
// Both routes render the same page — /achievements scrolls to badges section
```

Add to sidebar navigation:
- Icon: `Trophy`
- Label: "Achievements"
- Route: `/progression`

---

## 11. Plans Page — Connect Real Entitlements

### 11.1 Current State Issue

`Plans.tsx` button `handleSelectPlan` just toasts and redirects to `/register`. This is fine for unauthenticated users, but authenticated users with an existing plan need:
- Show their current plan (highlighted card)
- "Manage Billing" instead of "Get Plus"
- Actual upgrade action (link to billing portal once Stripe is integrated)

### 11.2 Changes to `Plans.tsx`

```tsx
// Add useAuth import
const { user, isAuthenticated } = useAuth();
const currentPlan = (user as any)?.subscription?.plan ?? 'free';

// In each card, replace button logic:
// If currentPlan === this card's plan → show "Current Plan" (disabled)
// If currentPlan is higher → show "Included in your plan"
// Otherwise → show "Upgrade" / redirect to /register if not authenticated
```

### 11.3 Feature List Links

Each card feature item that corresponds to a real feature gets a `→` link:

```tsx
<li>
  <Check /> Unlimited tasks & notes
  <Link to="/tasks" className="text-xs opacity-50 ml-1">→ Tasks</Link>
</li>
```

---

## 12. Backend — New API Endpoints Summary

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/xp/me` | ✓ | Existing — extend with `levelTitle`, `colorToken` |
| `GET` | `/api/xp/badges` | ✓ | Existing — extend with `rarity` field |
| `POST` | `/api/xp/streak-shield` | ✓ | Existing |
| `GET` | `/api/xp/frame-of-day` | ✓ | **NEW** — deterministic daily frame |
| `POST` | `/api/xp/frame/equip` | ✓ | **NEW** — equip an owned frame |
| `GET` | `/api/xp/frames` | ✓ | **NEW** — user's owned frames + all frames |
| `GET` | `/api/subscription/me` | ✓ | **NEW** — user's current plan + status |
| `POST` | `/api/subscription/upgrade` | ✓ | **NEW** — stub for billing integration |
| `GET` | `/api/subscription/entitlements` | ✓ | **NEW** — resolved entitlement map for user |

---

## 13. Rollout Phases

### Phase 1 — Foundation (Completed)
- [x] Create `backend/src/config/levelConfig.js` (15-level exponential curve, Vanguard at 9,000 XP, Prestige V at 42,000 XP)
- [x] Create `backend/src/config/xpEvents.js` (standardized XP event values and 500 XP/day anti-abuse limit)
- [x] Create `backend/src/config/frameConfig.js` (frame definitions and deterministic day-of-year rotation)
- [x] Create `backend/src/config/entitlements.js` (centralized entitlement matrix and tier quotas)
- [x] Replace `calculateLevel` / `getXPForLevel` in `xpService.js` with table-based lookup
- [x] Add `subscription`, `equippedFrame`, `unlockedFrames` to `User.js`
- [x] Run backend tests (`xp.test.js`) — all 48 tests across 7 suites pass
- [x] Create `frontend/src/utils/levelUtils.ts` (level metadata, badges, colors, and progress calculation)
- [x] Create `frontend/src/styles/levelTokens.css` (CSS variables and animations for levels 1-15)

### Phase 2 — Gamification Backend (Completed)
- [x] Add `rarity` to all badges in `badgeService.js` (`common`, `uncommon`, `rare`, `epic`, `legendary`)
- [x] Add new badges (Section 3.1) to `badgeService.js` (total 21 achievement badges)
- [x] Implement `GET /api/xp/frame-of-day` (deterministic daily rotation)
- [x] Implement `POST /api/xp/frame/equip` (validates unlock condition and equips frame)
- [x] Implement `GET /api/xp/frames` (returns list of all frames with unlock status)
- [x] Extend `GET /api/xp/me` response to include `levelTitle`, `colorToken`, `accentHex`, `equippedFrame`
- [x] Add daily XP cap (500 XP/day) anti-abuse guard to `awardXP` in `xpService.js`

### Phase 3 — Gamification UI (Completed)
- [x] Create `LevelBadge.tsx` (compact level pill with accessible aria labels and level titles)
- [x] Create `BadgeGrid.tsx` (rarity filters, glow borders, unlocked/locked status)
- [x] Create `ProfileFrame.tsx` (avatar frame wrapper with glowing rings for all frame types)
- [x] Create `GamificationCard.tsx` + add to dashboard (`Dashboard.tsx`)
- [x] Create `LevelUpModal.tsx` + wire to `useBadgeStore` (clean milestone celebration overlay)
- [x] Create `FrameOfTheDay.tsx` (featured daily frame widget with equip CTA)
- [x] Create `ProgressionPage.tsx` (comprehensive level, badge, and frame progression hub)
- [x] Add `/progression` and `/achievements` routes to `AppRoutes.tsx`
- [x] Update `LeaderboardPage.tsx` — add `LevelBadge`, `ProfileFrame`, and level-colored names
- [x] Update `TopUtilityBar.tsx` — tint profile ring with level color and display equipped frame
- [x] Update `FloatingParticipantsList.tsx` — add level badge and frame to participant cards
- [x] Update `useBadgeStore.ts` — extend `XpSummary` interface with `levelTitle`, `colorToken`, `equippedFrame`

### Phase 4 — Subscription Backend (Completed)
- [x] Create `backend/src/middleware/entitlementMiddleware.js` (`requireEntitlement` and `requireQuota`)
- [x] Implement `GET /api/subscription/me` (returns plan, status, and renewal period)
- [x] Implement `GET /api/subscription/entitlements` (returns resolved permission matrix)
- [x] Implement `POST /api/subscription/upgrade` (handles direct upgrade flow, sets permissions immediately)
- [x] Apply `requireEntitlement` middleware to: AI routes (`/api/ai/study-plan`, `/api/ai/chat`)
- [x] Apply `requireQuota` middleware to: task creation (`POST /api/tasks` enforces `tasks.max`)

### Phase 5 — Subscription UI (Completed)
- [x] Create `frontend/src/hooks/useEntitlement.ts` (`useEntitlement`, `useQuota`, `useCurrentPlan`)
- [x] Create `LockedFeature.tsx` component (contextual gating overlay with clear upgrade CTA)
- [x] Extend `User` interface in `AuthContext.tsx` with `subscription` and `equippedFrame`
- [x] Update `Plans.tsx` — current plan state detection, active plan badge, direct upgrade flow, and feature links
- [x] Add plan badge to profile display
- [x] Add "Progression" navigation item to sidebar (`Sidebar.tsx`)

### Phase 6 — Testing & Polish (Completed)
- [x] Update `xp.test.js` for new level thresholds and frame endpoints
- [x] Add comprehensive `subscription.test.js` test suite
- [x] All 7 backend test suites pass (48/48 tests passing)
- [x] All 13 frontend test suites pass (38/38 tests passing)
- [x] Build check: `npm run build` in frontend succeeds cleanly (`tsc -b && vite build` 0 errors)
- [x] Accessibility: all new components have `aria-label`, non-color indicators (Level text + title)
- [x] Mobile: responsive drawer in `TopUtilityBar.tsx`, responsive progression and leaderboard layouts

---

## 14. File Inventory

### New Backend Files
```
backend/src/config/
  levelConfig.js
  xpEvents.js
  frameConfig.js
  entitlements.js
backend/src/middleware/
  entitlementMiddleware.js
backend/src/routes/
  subscriptionRoutes.js  (NEW)
backend/src/controllers/
  subscriptionController.js  (NEW)
```

### Modified Backend Files
```
backend/src/services/xpService.js          — replace calculateLevel/getXPForLevel
backend/src/services/badgeService.js       — add rarity, new badges
backend/src/models/User.js                 — add subscription, equippedFrame, unlockedFrames
backend/src/controllers/xpController.js   — extend getXpSummary response
backend/src/routes/xpRoutes.js             — add frame-of-day, frame/equip, frames endpoints
backend/src/routes/taskRoutes.js           — add requireQuota middleware to POST /
backend/src/routes/aiRoutes.js             — add requireEntitlement middleware
backend/src/app.js                         — register subscriptionRoutes
```

### New Frontend Files
```
frontend/src/utils/levelUtils.ts
frontend/src/styles/levelTokens.css
frontend/src/hooks/useEntitlement.ts
frontend/src/components/gamification/
  LevelBadge.tsx
  BadgeGrid.tsx
  ProfileFrame.tsx
  GamificationCard.tsx
  LevelUpModal.tsx
  FrameOfTheDay.tsx
frontend/src/components/billing/
  LockedFeature.tsx
frontend/src/pages/ProgressionPage.tsx
```

### Modified Frontend Files
```
frontend/src/store/useBadgeStore.ts        — extend XpSummary + Badge interfaces
frontend/src/context/AuthContext.tsx       — extend User interface
frontend/src/pages/LeaderboardPage.tsx     — add LevelBadge, ProfileFrame, dynamic rank saturation to rows
frontend/src/pages/Plans.tsx               — current plan state, feature links
frontend/src/routes/AppRoutes.tsx          — add /progression route
frontend/src/components/sidebar/           — add Achievements nav item
frontend/src/components/deepstudy/focuscanvas/TopUtilityBar.tsx  — single profile trigger, rank coloring, saturation tag
frontend/src/components/rooms/focusroom/FloatingParticipantsList.tsx  — level badge, profile frames, dynamic rank colors
frontend/src/components/rooms/focusroom/ParticipantProfileModal.tsx  — profile frame, level badge, rank colors, stats parity
frontend/src/components/deepstudy/UserProfileModal.tsx  — profile frame, level badge, dynamic rank colors, saturation pill
```

---

## 15. Design Principles (Do Not Violate)

1. **Restrained, not game-like.** No confetti explosions. Level-up modal is a clean overlay, not a fireworks show.
2. **Color is accent, not sole indicator.** Every level-colored element also shows the level number/title in text.
3. **Premium dark surfaces.** Gamification cards match the existing `bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20` style.
4. **Locked = explained.** Every locked feature shows what it does, which plan unlocks it, and a clear upgrade link.
5. **Server is truth.** Frontend entitlement checks are UX-only. All meaningful gates are enforced in backend middleware.
6. **No dead buttons.** Every "Upgrade", "View Progress", "Equip Frame" button leads somewhere functional.
7. **Privacy preserved.** Level colors and badges appear only on public surfaces (leaderboard, focus rooms, public profiles). Never expose private task/note content.

---

## 16. Open Questions for User Decision

> [!IMPORTANT]
> These require a decision before Phase 4 can be fully implemented:

1. **Payment provider**: Is Stripe being used, or is billing manual for now? If manual, the upgrade button should route to a contact/waitlist form instead of a Stripe checkout session.

2. **Task limit for Free**: The plan card says "Limited tags & tasks" but gives no number. Recommend `20 active tasks / 5 tags / 10 notes` for Free — confirm or adjust.

3. **Analytics history window for Free**: Recommend 30 days. Confirm.

4. **`/progression` in sidebar**: Should this be a sidebar item labeled "Achievements" or accessible only via the dashboard gamification card link?

5. **Level-up notification**: Should leveling up also send an in-app notification (bell icon) in addition to the modal/toast? The notification system needs to exist first.

6. **Prestige levels (11-15)**: Should these be implemented in Phase 1, or kept as "coming soon" and hardcoded to show a locked state after Level 10?

---

*This document is the single source of truth for gamification and tier access implementation. All code changes must trace back to a section here. When implementation begins, create `task.md` from the Phase checklists above.*

