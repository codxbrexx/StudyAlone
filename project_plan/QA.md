# StudyAlone — Pre-Production Quality Assurance (QA) & Security Engine

> **Version:** 2.4.0  
> **Status:** Automated CI/CD & Local CLI Pre-Production Suite  
> **Primary Command:** `npm run qa`  

---

## 1. Overview & Architecture

The StudyAlone Quality Assurance engine is an automated, modular verification framework designed to validate every layer of the platform before production deployment. It provides static analysis, deep security scanning, test suite orchestration, UI/iconography compliance linting, and production asset validation.

```
Deep_Study/
├── qa/
│   ├── qa-runner.js                  # Master CLI orchestrator & report generator
│   ├── checks/
│   │   ├── security-secrets.js       # Secret scanner, .env leakage, OWASP headers, MV3 CSP
│   │   ├── typecheck-syntax.js       # TypeScript strict compile & JS syntax verification
│   │   ├── test-suites.js            # Jest (backend) & Vitest (frontend) test orchestrator
│   │   ├── design-integrity.js       # Zero-emoji policy linter & ModernHero layout auditor
│   │   └── production-build.js       # Vite production bundle build & asset size audit
│   └── utils/
│       └── logger.js                 # High-visibility ANSI terminal formatting & metrics
├── PRE_PRODUCTION_QA_REPORT.md       # Auto-generated certification report
└── QA.md                             # This documentation manual
```

---

## 2. Verification Phases

### Phase 1: Security & Secrets Leakage Scanner
- **Git Version Control Posture**: Verifies that live `.env`, `.env.production`, or `.env.local` files are never tracked in Git.
- **Static Secrets Inspection**: Scans all 440+ source files across `backend/src`, `frontend/src`, and `extension/` against regex signatures for:
  - Private key headers (`RSA`, `EC`, `OPENSSH`, `PGP`)
  - AWS access keys (`AKIA...`)
  - Razorpay live keys (`rzp_live_...`)
  - Stripe live keys (`sk_live_...`)
  - Google Cloud API keys (`AIzaSy...`)
- **Dangerous JavaScript Execution**: Audits client and extension code for unsafe primitives (`eval()`, `document.write()`).
- **Express OWASP Guard**: Asserts the presence of:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
  - `Cross-Origin-Resource-Policy: cross-origin`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - Strict CORS origin whitelisting (rejects unauthorized origins)
  - Raw body stream capture for payment webhook HMAC verification
- **Chrome Extension Manifest V3 Compliance**: Validates `manifest_version: 3`, strict `script-src 'self'` Content Security Policy (CSP), and strictly scoped host permissions (zero wildcard `<all_urls>`).

### Phase 2: Type Safety & Syntax Integrity
- **Frontend Strict TypeScript**: Executes `tsc -b` with strict null checks, unused local detection (`noUnusedLocals: true`), and zero type casting bypasses.
- **Extension Script Syntax**: Executes `node -c` syntax verification on all browser extension scripts (`popup.js`, `sidepanel.js`, `service-worker.js`, `content-bridge.js`).
- **Backend Core Script Syntax**: Executes `node -c` syntax verification across entry points and controllers (`server.js`, `app.js`, `authController.js`, `razorpayController.js`, `errorMiddleware.js`).
- **Configuration Parsing**: Validates JSON syntax across all `package.json` files and `manifest.json`.

### Phase 3: Automated Test Suites
- **Backend Jest Suite (`npm test` in `backend/`)**:
  - `security.test.js`: Validates OWASP security headers, CORS rejection, unauthenticated 401 routes, timing-safe HMAC SHA-256 webhook signatures, and 1MB request entity payload limits.
  - `auth.test.js`: Registration, login, JWT issuance, password hashing, and token validation.
  - `task.test.js`: CRUD task management, priority tags, user ownership scoping.
  - `subscription.test.js`: Tier management, entitlements, upgrades, and limits.
  - `room.test.js`: Focus room lifecycle, handles, and membership.
  - `xp.test.js`: Gamification, levels, badges, streak shields, and daily frames.
  - `ai.test.js`: RAG document parsing, syllabus breakdown, revision scheduler, and weekly AI digest.
  - `admin.test.js`: Role-based access control, metrics, and user status toggling.
- **Frontend Vitest Suite (`npx vitest run` in `frontend/`)**:
  - 13 test files / 38 unit & component tests covering `TaskManager`, `SpotifyPanel`, `TopBar`, `FocusHeatmap`, `GlobalTimer`, `Sidebar`, `Dashboard`, `TimerModal`, `Calendar`, `ClockInOut`, `PomodoroTimer`, `useTimerStore`, and device utilities.

### Phase 4: Design Integrity & Iconography Policy
- **Zero-Emoji Policy Linter**: Scans all landing page modern components (`DownloadSection`, `ModernHero`, `ComparisonSection`, `FooterSection`, `Header`, `HeroOfferBanner`, etc.) to guarantee 0 raw unicode emojis exist. All visual indicators must use crisp Lucide vector line icons with consistent stroke widths (`stroke-[1.75]`).
- **ModernHero Architecture Preservation**: Verifies that the editorial layout, serif headline typography ("Transform Your Productivity"), 3D desktop showcase, and floating interactive feature cards remain intact.

### Phase 5: Production Bundle & Asset Verification
- **Vite Production Bundling**: Compiles frontend assets with production minification and tree shaking.
- **Asset Integrity**: Asserts existence of `dist/index.html`, JavaScript chunks, and CSS stylesheets, verifying total bundle size metrics.

---

## 3. CLI Execution & Commands

| Command | Target Scope | Description |
|---|---|---|
| `npm run qa` | **Full Platform** | Executes all 5 QA phases and updates `PRE_PRODUCTION_QA_REPORT.md` |
| `npm run qa:security` | **Security Audit** | Scans secrets, .env exposure, headers, CORS, and extension CSP |
| `npm run qa:tests` | **Test Suites** | Executes Backend Jest + Frontend Vitest suites |
| `npm run qa:build` | **Build & Bundle** | Runs TypeScript compiler and Vite production build |

### Direct Runner Flags:
```bash
node qa/qa-runner.js --security   # Security scan only
node qa/qa-runner.js --typecheck  # TypeScript & syntax checks only
node qa/qa-runner.js --tests      # Test suites only
node qa/qa-runner.js --design     # Emoji policy & hero integrity only
node qa/qa-runner.js --build      # Production bundling only
```

---

## 4. Pre-Deployment Manual Verification Checklist

Before deploying to live staging or production infrastructure:

- [ ] **Environment Variables (`backend/.env`)**:
  - `PORT=5000`
  - `MONGO_URI` points to a secured MongoDB Atlas replica set with TLS/SSL.
  - `JWT_SECRET` is a 64+ character cryptographically random string.
  - `FRONTEND_URL` points to production domain (e.g., `https://studyalone.com`).
  - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` set to live production keys.
  - `RAZORPAY_WEBHOOK_SECRET` configured and matching Razorpay Dashboard webhook secret.
  - `GEMINI_API_KEY` set to an active Google AI Studio or Vertex API key.
- [ ] **Google Cloud Console OAuth**:
  - Authorized JavaScript origins: add `https://studyalone.com` and `https://api.studyalone.com`.
  - Authorized redirect URIs configured.
- [ ] **SSL / HTTPS**:
  - Ensure reverse proxy (Nginx / Cloudflare / Vercel) enforces HTTP to HTTPS redirection (HSTS enabled).
- [ ] **Chrome Web Store Extension**:
  - Run `zip -r studyalone-extension.zip extension/` (excluding `node_modules` and `.git`).
  - Upload to Chrome Developer Dashboard.

---

<div align="center"><i>StudyAlone Quality Engineering Documentation &bull; Certified Production-Ready</i></div>
