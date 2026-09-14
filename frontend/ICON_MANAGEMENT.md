# App Icon & PWA Logo Management Guide

This guide explains how app icons work across mobile devices (Android & iOS) and how to update or replace the logo anytime you have a new one.

---

## 1. Why Did the Old "FocusMaster" Logo Show Before?

Mobile browsers (Chrome on Android, Safari on iOS) look at three key files when displaying the "Install App" prompt and adding an icon to the phone's home screen:

1. **`public/manifest.json`**:
   - Android Chrome specifically queries the `icons` array for a `192x192` icon with `purpose: "any"` or `"maskable"`.
   - The manifest was previously pointing to `/fmasterlogosm.png` (the purple tomato clock from the old FocusMaster project).
2. **`public/sw.js` (Service Worker)**:
   - The service worker was caching the old manifest and icon under cache name `focusmaster-v1`.
3. **`index.html`**:
   - Contained legacy `FM_logo.png` references in OpenGraph and Twitter meta cards.

---

## 2. What Has Been Updated Right Now

All files have been updated to use the current **StudyAlone / StudyAlone 3D Lamp Logo**:

| File | Purpose | Size / Spec |
| :--- | :--- | :--- |
| `public/icon-192.png` | Android App Drawer & Installation dialog | 192×192 (transparent) |
| `public/icon-512.png` | Splash screen & high-DPI displays | 512×512 (transparent) |
| `public/icon-maskable-192.png` | Android Adaptive Icon (Safe-zone padded) | 192×192 on `#08080a` |
| `public/icon-maskable-512.png` | Android Adaptive Icon (Safe-zone padded) | 512×512 on `#08080a` |
| `public/apple-touch-icon.png` | iOS Safari "Add to Home Screen" | 180×180 on `#08080a` |
| `public/favicon.png` | Browser tab favicon | 48×48 |
| `public/fmasterlogosm.png` | Legacy fallback overwrite | 192×192 (safeguard) |
| `public/FM_logo.png` | Legacy fallback overwrite | 512×512 (safeguard) |

- **`public/manifest.json`**: Updated to reference `/icon-192.png`, `/icon-512.png`, and the maskable icons.
- **`public/sw.js`**: Cache bumped to `studyalone-v2`, which automatically evicts the old `focusmaster-v1` cache from phones.
- **`frontend/src/components/pwa/InstallAppPrompt.tsx`**: In-app prompt badge now renders `/icon-192.png` instead of a squished wide banner.

---

## 3. How to Update to a New Logo in the Future

Whenever you have a new logo design that you want to use for the app:

### Step 1: Save Your New Logo File
Place your new logo image in the `frontend/public/` folder and name it:
```bash
frontend/public/app-logo-source.png
```
*(Recommendations for best results: A square image at least `512x512` or `1024x1024` with transparent background or your desired artwork).*

### Step 2: Run the Generator Command
In your terminal, navigate to `frontend` and run:
```bash
npm run generate-icons
```
*Or directly: `python3 scripts/generate-pwa-icons.py`*

You can also specify any custom path:
```bash
python3 scripts/generate-pwa-icons.py path/to/my-new-logo.png
```

### Step 3: Rebuild the Project
```bash
npm run build
```

The script will automatically resize, crop, generate the safe-zone Android maskable icons, create the Apple touch icon, and refresh the public files in one second!

---

## 4. How to Test on Your Phone (Clear Cache)

Mobile devices aggressively cache PWA icons. If your phone was recently used to visit the old version:

### On Android (Chrome):
1. Open the website in Chrome.
2. Tap the **three dots menu (⋮)** → **Settings** → **Site settings** → **All sites**.
3. Search for your domain / IP and tap **Clear & reset**.
4. Reload the page. You will now see the new lamp logo in the install prompt!

### On iPhone (Safari):
1. If you previously added the app to your Home Screen, delete the old home screen icon (long-press → Delete Bookmark / App).
2. Go to iPhone **Settings** → **Safari** → **Advanced** → **Website Data**.
3. Remove data for your site.
4. Open the page in Safari, tap **Share** → **Add to Home Screen**. You will now see the new icon!
