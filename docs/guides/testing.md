# Testing & Quality Assurance Guide

Comprehensive testing guide for the DeepStudy platform covering unit tests, integration tests, and Playwright end-to-end (E2E) testing.

---

## E2E Testing with Playwright

DeepStudy utilizes [Playwright](https://playwright.dev/) for production-level end-to-end browser testing.

### Test Suites Overview

| Test Suite | File Path | Focus Area |
|---|---|---|
| **Authentication & Guest Flow** | `frontend/e2e/auth.spec.ts`, `auth-fixes.spec.ts` | Login, Registration, Guest login flow, cookie consent |
| **Focus Canvas & Ambient Studio** | `frontend/e2e/focus-canvas.spec.ts` | Zen mode toggle (`Key M`), ambient sound engine, background scene switcher |
| **Real-Time Focus Rooms** | `frontend/e2e/focus-rooms.spec.ts` | Focus room list, room creation modal, active room dock widget |
| **Dual-Mode Timer & Clock In** | `frontend/e2e/timer.spec.ts` | Pomodoro vs Stopwatch toggle, clock-in/out attendance trigger |
| **Kanban & RAG Notes** | `frontend/e2e/tasks-notes.spec.ts` | Task board navigation, task creation, AI RAG notes drawer |
| **Leaderboards & Micro-Gifting** | `frontend/e2e/leaderboard-social.spec.ts` | Global vs Friends rankings, micro-gifting trigger, user profile card |

---

## Running E2E Tests

### 1. Install Playwright Browsers
```bash
cd frontend
npx playwright install chromium
```

### 2. Run All E2E Tests
```bash
cd frontend
npm run test:e2e
```

### 3. Run Desktop Chromium Suite
```bash
cd frontend
npx playwright test --project=chromium --reporter=list
```

### 4. Run Interactive Playwright UI Mode
```bash
cd frontend
npx playwright test --ui
```

---

## Backend Unit & Integration Tests

Backend API endpoints and services are tested using Vitest and Supertest:

```bash
cd backend
npm test
```

---

**Last Updated:** August 2026
