/**
 * content-bridge.js — Content Script
 * Runs on the DeepStudy web app pages.
 * 1. Copies auth_token from localStorage -> chrome.storage.local so the extension
 *    can make authenticated API calls without the user logging in twice.
 * 2. Bridges bi-directional timer state between Web App and Extension Service Worker.
 */

(function initContentBridge() {
  // ── Auth Token Synchronization ──────────────────────────────────────────────
  const token = localStorage.getItem('auth_token');
  if (token) {
    chrome.runtime.sendMessage({ type: '__DS_TOKEN_SYNC__' }, () => {
      if (chrome.runtime.lastError) { /* ignore */ }
    });
    chrome.storage.local.set({ ds_token: token });
  }

  // Watch for future token changes (login / logout)
  const _setItem = localStorage.setItem.bind(localStorage);
  const _removeItem = localStorage.removeItem.bind(localStorage);

  localStorage.setItem = function (key, value) {
    _setItem(key, value);
    if (key === 'auth_token') {
      chrome.storage.local.set({ ds_token: value });
    }
  };

  localStorage.removeItem = function (key) {
    _removeItem(key);
    if (key === 'auth_token') {
      chrome.storage.local.remove('ds_token');
    }
  };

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
  });

  // Inbound: Extension Service Worker -> Web App
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.source === 'ds-ext') {
      window.postMessage(msg, '*');
    }
  });
})();
