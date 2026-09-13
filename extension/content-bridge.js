/**
 * content-bridge.js — Content Script
 * Runs on the DeepStudy web app pages.
 * Copies auth_token from localStorage → chrome.storage.local so the extension
 * can make authenticated API calls without the user logging in twice.
 */

(function syncAuthToken() {
  const token = localStorage.getItem('auth_token');
  if (token) {
    chrome.runtime.sendMessage({ type: '__DS_TOKEN_SYNC__' }); // wake SW if needed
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
})();
