# StudyAlone Browser Extension

A production-ready **Chrome Extension (Manifest V3)** companion for the StudyAlone platform.
Access your Pomodoro timer, tasks, and focus stats without leaving your current tab.

---

## Features

| Feature | Where |
|---------|-------|
| 🍅 Pomodoro timer with modes (Focus / Short / Long) | Popup + Side Panel |
| ⏱ Live countdown badge on extension icon | Chrome toolbar |
| ✅ View, complete, and quick-add tasks | Popup + Side Panel |
| 📊 Today's sessions, streak, and XP | Popup + Side Panel |
| 🔔 Desktop notification on timer completion | System notification |
| 📋 Right-click any selected text → "Add to StudyAlone Tasks" | Context menu |
| 🔐 Zero re-login — syncs token from the web app automatically | Content script |
| 🖥 Side panel — full task list + history | Chrome side panel |

---

## Directory Structure

```
extension/
├── manifest.json          ← MV3 manifest (permissions, icons, content scripts)
├── service-worker.js      ← Background: alarms, badge, notifications, API calls
├── content-bridge.js      ← Content script: syncs auth_token → chrome.storage
├── popup/
│   ├── popup.html         ← 360px popup: timer + tasks
│   ├── popup.js           ← Popup logic (timer controls, task CRUD, stats)
│   └── popup.css          ← Premium Inter-font design (purple design system)
├── sidepanel/
│   ├── sidepanel.html     ← Full side panel: timer + tasks + history
│   ├── sidepanel.js       ← Side panel logic
│   └── sidepanel.css      ← Full-height purple-header design
├── icons/
│   ├── icon-16.png        ← 16×16 toolbar icon
│   ├── icon-48.png        ← 48×48 extension management icon
│   └── icon-128.png       ← 128×128 Chrome Web Store icon
├── scripts/
│   └── generate-icons.js  ← Node.js icon generator (requires `canvas` npm pkg)
├── package.json           ← node_modules for generate-icons.js only
└── CHROMEWEBSTORE.md      ← Store listing metadata, permissions justification
```

---

## Setup & Development

### Prerequisites

```bash
# System dependencies for the `canvas` npm package (icon generator only)
sudo apt update
sudo apt install -y libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

# Node dependencies (icon generator script only — NOT bundled into extension)
cd extension/
npm install
```

### 1. Generate Icons

```bash
node scripts/generate-icons.js
# Output: icons/icon-16.png  icons/icon-48.png  icons/icon-128.png
```

### 2. Load in Chrome (unpacked)

1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder (this directory)
5. The StudyAlone extension icon appears in your toolbar

### 3. Connect to the Web App

1. Start the backend: `cd backend && npm run dev`
2. Start the frontend: `cd frontend && npm run dev`
3. Open `http://localhost:5173` in Chrome and **log in**
4. The content script automatically copies your token to the extension
5. Click the extension icon — you're connected!

> **No re-login needed.** The `content-bridge.js` content script watches for
> `localStorage.auth_token` changes and syncs them to `chrome.storage.local`.

---

## How It Works

### Auth Flow

```
Web App Login → localStorage.auth_token
      ↓ (content-bridge.js content script)
chrome.storage.local { ds_token }
      ↓
Extension popup / side panel reads ds_token
      ↓
API calls to backend with Bearer token
```

### Timer Architecture

```
Popup / Side Panel
  → chrome.runtime.sendMessage({ type: 'TIMER_START', ... })
  → Service Worker stores state in chrome.storage.local
  → chrome.alarms fires every second
  → Service Worker ticks, updates badge text
  → On completion: chrome.notifications fires desktop alert
  → Session auto-logged to POST /sessions
```

### Context Menu

Right-click any selected text on any page:
- Select **"Add to StudyAlone Tasks"**
- Task is created via the API using your stored token
- Desktop notification confirms success

---

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/auth/profile` | Verify auth, get user name |
| GET | `/analytics/stats` | Today sessions, streak, XP |
| GET | `/tasks` | Fetch task list |
| POST | `/tasks` | Create task |
| PATCH | `/tasks/:id` | Toggle task complete |
| POST | `/sessions` | Log completed Pomodoro |
| GET | `/sessions` | Session history |

---

## Building for Production

### Update the API URL

In `service-worker.js` and `popup/popup.js` and `sidepanel/sidepanel.js`:

```js
// Change this:
const API_BASE = 'http://localhost:5000/api';
// To your production URL:
const API_BASE = 'https://api.studyalone.com/api';

// And the app URL:
const APP_URL = 'https://studyalone.com';
```

Also update `manifest.json` → `host_permissions` and `content_scripts.matches`.

### Package for Chrome Web Store

```bash
# From project root:
cd extension

# Create a clean ZIP (exclude node_modules, .git, package files)
zip -r ../studyalone-extension.zip . \
  --exclude "node_modules/*" \
  --exclude "*.json" \
  --exclude "scripts/*" \
  --exclude "package*" \
  --exclude ".git*"

# Manually add manifest.json back (it IS needed):
zip -r ../studyalone-extension.zip manifest.json
```

Or use the helper:

```bash
npm run package   # (if you add this script to package.json)
```

### Chrome Web Store Submission

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Click **Add new item** → Upload the ZIP
3. Fill in details from `CHROMEWEBSTORE.md`
4. Add at least 1 screenshot (1280×800 or 640×400)
5. Submit for review

---

## Security Notes

- The extension only requests permissions it uses (no broad `<all_urls>` host access)
- Auth token is stored in `chrome.storage.local` (not web-accessible)
- No remote code execution — all JS is bundled locally
- Content script only runs on StudyAlone domains (`localhost:5173`, `studyalone.com`)
- Service worker uses `chrome.alarms` (not `setInterval`) for persistence

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "No token" / auth gate shows | Log in to the web app first, then click the extension |
| Timer badge not updating | Check `chrome://extensions` — errors in service worker? |
| Tasks not loading | Ensure backend is running on port 5000 |
| Notifications not showing | Chrome `Settings → Notifications` → Allow for extensions |
| Icons missing | Run `node scripts/generate-icons.js` |

---

## License

Part of the StudyAlone platform. See root `README.md` for license information.
