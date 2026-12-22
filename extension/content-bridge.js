/**
 * content-bridge.js — Content Script
 * Runs on the StudyAlone web app pages.
 * 1. Copies auth_token from localStorage -> chrome.storage.local so the extension
 *    can make authenticated API calls without the user logging in twice.
 * 2. Bridges bi-directional timer state between Web App and Extension Service Worker.
 * 3. Feature 18: Forwards GUARDIAN_TOGGLE events from the web app to the service worker.
 */

(function initContentBridge() {
  // ── Auth Token Synchronization ──────────────────────────────────────────────
  // Polled: content scripts run in their own world, so wrapping
  // localStorage.setItem here never sees the page's own login and logout.
  let lastToken;
  const syncToken = () => {
    const token = localStorage.getItem('auth_token');
    if (token === lastToken) return;
    lastToken = token;
    try {
      if (token) chrome.storage.local.set({ ds_token: token });
      else chrome.storage.local.remove('ds_token');
    } catch {
      clearInterval(tokenPoll); // extension was reloaded; this script is orphaned
    }
  };
  const tokenPoll = setInterval(syncToken, 2000);
  syncToken();

  // ── Bi-directional Timer Messaging ─────────────────────────────────────────

  // Outbound: Web App -> Extension Service Worker
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data && event.data.source === 'ds-webapp') {
      try {
        chrome.runtime.sendMessage(event.data, () => {
          if (chrome.runtime.lastError) {
            // Service worker may be terminating/waking
          }
        });
      } catch (err) {
        // Context invalidated or extension reloading
      }
    }
    // Feature 18: Forward Focus Guardian toggle from web app settings
    if (event.data && event.data.source === 'sa-webapp' && event.data.type === 'GUARDIAN_TOGGLE') {
      try {
        chrome.runtime.sendMessage({
          type:    'GUARDIAN_TOGGLE',
          enabled: event.data.enabled,
          mode:    event.data.mode,
        }, () => {
          if (chrome.runtime.lastError) { /* Service worker waking */ }
        });
      } catch (_) {}
    }
  });

  // Inbound: Extension Service Worker -> Web App
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.source === 'ds-ext') {
      window.postMessage(msg, '*');
    }
  });
})();
