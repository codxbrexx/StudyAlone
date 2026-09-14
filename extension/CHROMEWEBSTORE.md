# CHROMEWEBSTORE.md — StudyAlone Extension Store Listing

> Single source of truth for all Chrome Web Store metadata.
> Copy-paste directly into the Chrome Developer Dashboard.

---

## Listing Metadata

| Field | Value |
|-------|-------|
| **Extension Name** | StudyAlone — Focus & Pomodoro Timer |
| **Short Name** | StudyAlone |
| **Version** | 1.0.0 |
| **Category** | Productivity |
| **Language** | English |
| **Last Updated** | 2026-09-07 |

---

## Short Description (132 chars max)

```
Pomodoro timer, tasks & focus stats — from any tab. Syncs with your StudyAlone account.
```

## Full Description (up to 16,000 chars)

```
StudyAlone — Focus & Pomodoro Timer

Stay in the zone without switching tabs. The StudyAlone extension brings your entire focus
workflow directly into Chrome.

WHAT IT DOES:

🍅 Pomodoro Timer
Start a 25-minute focus session, a 5-minute short break, or a 15-minute long break in one
click. The live countdown appears on the extension icon badge so you always know how much
time is left — no need to switch tabs.

✅ Task Management
View your pending tasks, mark them complete, and add new ones without leaving your current
page. Right-click any selected text on any webpage to instantly add it as a StudyAlone task.

📊 Focus Stats
See today's completed sessions, your current daily streak, and XP earned — right in the
popup header.

🔔 Desktop Notifications
Get a desktop notification the moment your Pomodoro finishes. Your session is automatically
logged to your StudyAlone account.

🖥 Side Panel
Open the full side panel for a detailed view: complete task list with filters (Pending /
In Progress / Done), timer, and recent session history.

🔐 Zero Re-Login
If you're already logged in to StudyAlone in Chrome, the extension connects automatically.
No second login required.

HOW TO GET STARTED:
1. Install the extension
2. Log in at studyalone.com (or http://localhost:5173 for local dev)
3. Click the extension icon — you're connected
4. Start your first Pomodoro!

PRIVACY:
- Only connects to studyalone.com (your own account's API)
- No data is sold or shared with third parties
- All data stays on StudyAlone servers you control
```

---

## Permissions Justification

> Required for Chrome Web Store submission. Each permission needs a specific reason.

### `permissions`

| Permission | Justification |
|-----------|---------------|
| `storage` | Stores the auth token and timer state locally so the extension stays connected between sessions and the timer persists when the popup is closed. |
| `alarms` | Drives the Pomodoro countdown. `chrome.alarms` is required because service workers terminate after ~30 seconds of inactivity — `setInterval` would lose the timer. |
| `notifications` | Shows a desktop notification when a Pomodoro session completes, so users don't have to watch the timer. |
| `sidePanel` | Powers the full-height side panel that shows the complete task list, timer, and session history. |
| `contextMenus` | Adds a right-click "Add to StudyAlone Tasks" option when text is selected on any page, allowing quick task capture without opening the app. |
| `tabs` | Required to open the side panel on the correct window (chrome.sidePanel.open requires a windowId obtained from chrome.tabs.query). Also used to open the StudyAlone app in a new tab when the user clicks "Open App". |

### `host_permissions`

| Host | Justification |
|------|---------------|
| `http://localhost:5000/*` | Development: StudyAlone backend API runs here during local development. |
| `https://studyalone.com/*` | Production: The StudyAlone web app. The content script runs here to sync the auth token from the web app's localStorage to chrome.storage. |
| `https://api.studyalone.com/*` | Production: The StudyAlone backend REST API. All timer session logging, task CRUD, and stats fetching go here. |

---

## Privacy & Data Use

### Data Collected by the Extension

| Data | Storage | Purpose | Shared? |
|------|---------|---------|---------|
| JWT auth token | `chrome.storage.local` | Authenticate API requests | No |
| Timer state (mode, seconds, tag) | `chrome.storage.local` | Persist timer across popup open/close | No |
| Rendered icon data URL | `chrome.storage.local` | Cache for notification icon | No |

### Data Sent to External Servers

The extension sends data **only to the StudyAlone API** (`api.studyalone.com` / `localhost:5000`):
- `GET /auth/profile` — verify session
- `GET /analytics/stats` — fetch stats
- `GET/POST/PATCH /tasks` — task management
- `POST /sessions` — log completed Pomodoro sessions

**No data is sent to any advertising network, analytics service, or third party.**

---

## Screenshots Needed

> Capture these and upload to the Chrome Web Store dashboard.

| # | Size | Content |
|---|------|---------|
| 1 | 1280×800 | Extension popup open, timer running, task list visible |
| 2 | 1280×800 | Side panel open showing full task list and session history |
| 3 | 640×400 | Context menu "Add to StudyAlone Tasks" option highlighted |

---

## Privacy Policy

**Required URL**: Host a privacy policy page at `https://studyalone.com/privacy`.

Draft content:

```
Privacy Policy for StudyAlone Chrome Extension

Last updated: September 2026

What data we collect:
The StudyAlone extension stores your authentication token and timer preferences
locally in your browser using chrome.storage.local. This data never leaves your
browser except when making API calls to your StudyAlone account at studyalone.com.

What data we send:
Timer sessions, task operations, and stats requests are sent to the StudyAlone API
(api.studyalone.com) using your account's authentication token.

What data we do NOT collect:
- Browsing history
- Page content
- Personal information beyond what you provide to StudyAlone
- Any data from third-party websites

Data sharing:
We do not sell, trade, or share your data with any third party.

Contact: support@studyalone.com
```

---

## Version History

| Version | Date | Summary |
|---------|------|---------|
| 1.0.0 | 2026-09-07 | Initial production release: Pomodoro timer, tasks, stats, side panel, context menu |

---

## Pre-Publish Checklist

- [ ] Icons at correct dimensions: 16×16, 48×48, 128×128
- [ ] All permissions have specific justifications (above)
- [ ] Privacy policy URL is live
- [ ] At least 1 screenshot (1280×800 or 640×400)
- [ ] `manifest_version: 3` confirmed
- [ ] ZIP excludes `node_modules/`, `.git/`, `package*.json`, `scripts/`
- [ ] Production API URLs in service-worker.js, popup.js, sidepanel.js
- [ ] `host_permissions` updated to production domains only
- [ ] `content_scripts.matches` updated to production domain only
- [ ] Tested on Chrome stable with a fresh unpacked load
