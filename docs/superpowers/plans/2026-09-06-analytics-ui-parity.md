# Analytics UI Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the remaining analytics daily timeline, Digital Habits card, and gradient-removal UI gaps.

**Architecture:** Keep the existing `ActivitiesSummaryModal` and store boundaries. Derive selected-day sessions in the modal, render a CSS-positioned 24-hour chart, and add a self-contained promo card. Change only the scene thumbnail overlay utility class in `ScenePickerModal`.

**Tech Stack:** React, TypeScript, Tailwind CSS, lucide-react, Vitest, Vite.

---

### Task 1: Add daily timeline data and chart UI

**Files:**
- Modify: `frontend/src/components/deepstudy/ActivitiesSummaryModal.tsx`
- Test: `frontend/src/tests/components/ActivitiesSummaryModal.test.tsx` (create if absent)

- [ ] **Step 1: Add a focused rendering test** asserting the analytics tab exposes the six hour labels and Digital Habits CTA.
- [ ] **Step 2: Run the focused test and verify it fails before implementation.**
- [ ] **Step 3: Derive sessions for `selectedDate`, calculate total minutes, and render emerald bars positioned from session start time with minimum visible width and clamped duration.
- [ ] **Step 4: Add axis labels and the “Track Your Digital Habits” card with an install link using `target="_blank"` and `rel="noreferrer"`.
- [ ] **Step 5: Run the focused test and verify it passes.**

### Task 2: Remove the remaining scene gradient

**Files:**
- Modify: `frontend/src/components/deepstudy/ScenePickerModal.tsx`

- [ ] **Step 1: Replace `bg-gradient-to-t from-black/80 via-black/20 to-transparent` with `bg-black/60`.
- [ ] **Step 2: Search the edited files to confirm no gradient utility remains.

### Task 3: Regression verification

**Files:**
- No source changes.

- [ ] **Step 1: Run `npm test -- --run` from `frontend` and require all tests to pass.
- [ ] **Step 2: Run `npx tsc --noEmit` from `frontend` and require exit code 0.
- [ ] **Step 3: Run `npm run build` from `frontend` and require exit code 0.
- [ ] **Step 4: Review `git diff` and status, then commit the implementation.
