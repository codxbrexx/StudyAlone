# Testing & Quality Assurance Guide

Comprehensive production-level testing guide for the StudyAlone platform covering unit tests, integration tests, and Playwright end-to-end (E2E) testing.

---

## Production Playwright E2E Test Suite Matrix

StudyAlone uses [Playwright](https://playwright.dev/) to guarantee production stability, layout responsiveness, state persistence, accessibility compliance, and real-time reliability.

| Test Suite | File Path | Scope & Assertions | Status |
|---|---|---|---|
| **Auth & Guest Flow** | `frontend/e2e/auth.spec.ts` | Login, registration, guest account instantiation, cookie preferences | PASSED |
| **Focus Canvas & Ambient Studio** | `frontend/e2e/focus-canvas.spec.ts` | Zen mode hotkey (`Key M`), procedural Web Audio controls, scene background switching | PASSED |
| **Real-Time Focus Rooms** | `frontend/e2e/focus-rooms.spec.ts` | Focus rooms modal, general room list, active room dock bar widget | PASSED |
| **Dual-Mode Timer & Clock In** | `frontend/e2e/timer.spec.ts` | Pomodoro vs Stopwatch toggle, clock-in/out session triggers | PASSED |
| **Kanban Tasks & RAG Notes** | `frontend/e2e/tasks-notes.spec.ts` | Kanban board columns, task creation, RAG notes workspace & AI coach trigger | PASSED |
| **Leaderboards & Social** | `frontend/e2e/leaderboard-social.spec.ts` | Global vs Friends rankings, micro-gifting trigger, user profile card | PASSED |
| **Responsive Viewports** | `frontend/e2e/responsive-layout.spec.ts` | Mobile (375x667), Tablet (768x1024), Ultra-wide (1920x1080) layout adaptivity | PASSED |
| **Reliability & Persistence** | `frontend/e2e/reliability-persistence.spec.ts` | Page reload auth state retention, localStorage theme persistence, rapid hotkey stability | PASSED |
| **Accessibility (WCAG)** | `frontend/e2e/accessibility-a11y.spec.ts` | Tab keyboard navigation, Escape key modal dismissals | PASSED |

---

## Running Playwright E2E Tests

### 1. Install Playwright Browsers
```bash
cd frontend
npx playwright install chromium
```

### 2. Run Complete Desktop Chromium Suite
```bash
cd frontend
npx playwright test e2e/focus-canvas.spec.ts e2e/focus-rooms.spec.ts e2e/timer.spec.ts e2e/tasks-notes.spec.ts e2e/leaderboard-social.spec.ts e2e/responsive-layout.spec.ts e2e/reliability-persistence.spec.ts e2e/accessibility-a11y.spec.ts --project=chromium --reporter=list
```

### 3. Run Playwright Interactive UI Dashboard
```bash
cd frontend
npx playwright test --ui
```

---

## Backend Unit & Integration Testing

Backend API endpoints and database services are verified using Vitest and Supertest:

```bash
cd backend
npm test
```

---

**Last Updated:** August 2026
