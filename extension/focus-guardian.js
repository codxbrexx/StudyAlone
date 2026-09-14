/**
 * focus-guardian.js — StudyAlone Smart Focus Guardian (Content Script)
 * Feature 18: Reel & Feed Restrictor
 *
 * Injected on high-distraction pages when an active focus session is running.
 * Behaviour is controlled by ds_guardian_enabled + ds_block_mode in chrome.storage.
 *
 * Modes:
 *   soft  — injects an overlay card over scroll-feed containers (default)
 *   hard  — replaces the entire page body with a StudyAlone block screen
 */

(function StudyAloneFocusGuardian() {
  'use strict';

  // ── Constants ───────────────────────────────────────────────────────────────
  const OVERLAY_ID   = 'sa-focus-guardian-overlay';
  const HARD_ID      = 'sa-focus-guardian-hard';
  const STORAGE_KEYS = ['ds_timer', 'ds_guardian_enabled', 'ds_block_mode'];

  // CSS selectors for each site's infinite-scroll feed / reel containers
  const FEED_SELECTORS = [
    // Instagram — Reels & main feed
    'main[role="main"]',
    '[data-pagelet="FeedUnit"]',
    '._aa8j',
    // YouTube — Shorts feed
    'ytd-reel-video-renderer',
    'ytd-shorts',
    '#shorts-container',
    // TikTok
    '.tiktok-feed',
    'div[class*="DivVideoFeedV2"]',
    // Twitter / X — home timeline
    '[data-testid="primaryColumn"] [data-testid="cellInnerDiv"]',
    // Reddit — front page / subreddit feed
    '#siteTable',
    'div[data-testid="post-container"]',
    // Facebook — news feed
    '[role="feed"]',
  ];

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function getSessionLabel(mode) {
    if (mode === 'short') return 'Short Break';
    if (mode === 'long')  return 'Long Break';
    return 'Focus Session';
  }

  function isGuardianActive(timerState, enabled) {
    return enabled && timerState && timerState.running && timerState.mode === 'focus';
  }

  // ── Overlay CSS injection ───────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('sa-guardian-styles')) return;
    const style = document.createElement('link');
    style.id   = 'sa-guardian-styles';
    style.rel  = 'stylesheet';
    style.href = chrome.runtime.getURL('focus-guardian-overlay.css');
    document.head.appendChild(style);
  }

  // ── Soft Block ──────────────────────────────────────────────────────────────
  function buildSoftOverlay(timerState) {
    if (document.getElementById(OVERLAY_ID)) return;

    const remaining = timerState.running
      ? Math.max(0, timerState.totalSeconds - Math.floor((Date.now() - timerState.startedAt) / 1000))
      : (timerState.remaining ?? timerState.totalSeconds);

    const el = document.createElement('div');
    el.id = OVERLAY_ID;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'StudyAlone Focus Guardian');
    el.innerHTML = `
      <div class="sa-guardian-card">
        <div class="sa-guardian-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Focus Guardian</span>
        </div>
        <div class="sa-guardian-status">
          <div class="sa-guardian-mode">${getSessionLabel(timerState.mode)}</div>
          <div class="sa-guardian-timer" id="sa-guardian-countdown">${formatTime(remaining)}</div>
          <div class="sa-guardian-msg">You're in deep focus mode.<br>Reels and feeds are blocked.</div>
        </div>
        <div class="sa-guardian-actions">
          <button class="sa-guardian-btn-primary" id="sa-guardian-go-app">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Back to StudyAlone
          </button>
          <button class="sa-guardian-btn-escape" id="sa-guardian-escape">
            Take a break (pause session)
          </button>
        </div>
        <div class="sa-guardian-tip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          <span id="sa-guardian-tip-text">Stay locked in — you're almost there!</span>
        </div>
      </div>
    `;

    // Wire buttons
    el.querySelector('#sa-guardian-go-app')?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
    });
    el.querySelector('#sa-guardian-escape')?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'TIMER_PAUSE' }, () => {
        removeOverlays();
      });
    });

    document.body.appendChild(el);
    startCountdown(remaining);
    hideFeedContainers();
  }

  function hideFeedContainers() {
    FEED_SELECTORS.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach(node => {
          node.setAttribute('data-sa-hidden', 'true');
          node.style.visibility = 'hidden';
          node.style.pointerEvents = 'none';
        });
      } catch (_) {}
    });
  }

  function restoreFeedContainers() {
    document.querySelectorAll('[data-sa-hidden="true"]').forEach(node => {
      node.removeAttribute('data-sa-hidden');
      node.style.visibility = '';
      node.style.pointerEvents = '';
    });
  }

  // ── Countdown ticker ────────────────────────────────────────────────────────
  let _countdownInterval = null;

  function startCountdown(initialSeconds) {
    clearInterval(_countdownInterval);
    let remaining = initialSeconds;
    const el = document.getElementById('sa-guardian-countdown');
    const tips = [
      'Every second counts — keep going!',
      'Deep work builds deep knowledge.',
      'The best students stay off their feed.',
      'Almost there — reward yourself after!',
      'One focused session changes everything.',
    ];
    let tipIdx = 0;
    const tipEl = document.getElementById('sa-guardian-tip-text');

    _countdownInterval = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (el) el.textContent = formatTime(remaining);
      // Rotate tips every 30s
      if (remaining % 30 === 0 && tipEl) {
        tipIdx = (tipIdx + 1) % tips.length;
        tipEl.textContent = tips[tipIdx];
      }
      if (remaining <= 0) {
        clearInterval(_countdownInterval);
        removeOverlays();
      }
    }, 1000);
  }

  // ── Hard Block ──────────────────────────────────────────────────────────────
  function buildHardBlock(timerState) {
    if (document.getElementById(HARD_ID)) return;

    const remaining = timerState.running
      ? Math.max(0, timerState.totalSeconds - Math.floor((Date.now() - timerState.startedAt) / 1000))
      : (timerState.remaining ?? timerState.totalSeconds);

    const el = document.createElement('div');
    el.id = HARD_ID;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'StudyAlone Focus Block');

    el.innerHTML = `
      <div class="sa-hard-inner">
        <div class="sa-hard-shield">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <h1 class="sa-hard-title">Focus Guardian Active</h1>
        <p class="sa-hard-subtitle">This site is blocked while your Pomodoro session is running.</p>
        <div class="sa-hard-timer" id="sa-hard-countdown">${formatTime(remaining)}</div>
        <p class="sa-hard-label">remaining in this session</p>
        <div class="sa-hard-domain">${window.location.hostname}</div>
        <div class="sa-hard-actions">
          <button class="sa-hard-btn-primary" id="sa-hard-go-app">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Return to StudyAlone
          </button>
          <button class="sa-hard-btn-escape" id="sa-hard-escape">
            End session early
          </button>
        </div>
        <p class="sa-hard-tip">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          Powered by StudyAlone Focus Guardian (Pro)
        </p>
      </div>
    `;

    // Wire buttons
    el.querySelector('#sa-hard-go-app')?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
    });
    el.querySelector('#sa-hard-escape')?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'TIMER_PAUSE' }, () => {
        removeOverlays();
      });
    });

    // Take over body
    document.documentElement.style.overflow = 'hidden';
    document.body.innerHTML = '';
    document.body.appendChild(el);

    // Start hard-block countdown
    let rem = remaining;
    const countEl = document.getElementById('sa-hard-countdown');
    _countdownInterval = setInterval(() => {
      rem = Math.max(0, rem - 1);
      if (countEl) countEl.textContent = formatTime(rem);
      if (rem <= 0) {
        clearInterval(_countdownInterval);
        removeOverlays();
        window.location.reload();
      }
    }, 1000);
  }

  // ── Cleanup ──────────────────────────────────────────────────────────────────
  function removeOverlays() {
    clearInterval(_countdownInterval);
    document.getElementById(OVERLAY_ID)?.remove();
    document.getElementById(HARD_ID)?.remove();
    restoreFeedContainers();
    document.documentElement.style.overflow = '';
  }

  // ── Main boot ────────────────────────────────────────────────────────────────
  async function boot() {
    const result = await chrome.storage.local.get(STORAGE_KEYS);
    const timerState = result.ds_timer ?? {};
    const enabled    = result.ds_guardian_enabled ?? false;
    const mode       = result.ds_block_mode ?? 'soft';

    if (!isGuardianActive(timerState, enabled)) return;

    injectStyles();

    if (mode === 'hard') {
      buildHardBlock(timerState);
    } else {
      buildSoftOverlay(timerState);
    }
  }

  // ── Runtime message listener — react to timer state changes ─────────────────
  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg) return;

    // Service worker broadcasts timer state
    if (msg.source === 'ds-ext' && msg.type === 'TIMER_STATE') {
      const state = msg.state ?? {};
      chrome.storage.local.get(['ds_guardian_enabled', 'ds_block_mode']).then(result => {
        const enabled = result.ds_guardian_enabled ?? false;
        const mode    = result.ds_block_mode ?? 'soft';

        if (isGuardianActive(state, enabled)) {
          injectStyles();
          if (!document.getElementById(OVERLAY_ID) && !document.getElementById(HARD_ID)) {
            if (mode === 'hard') buildHardBlock(state);
            else buildSoftOverlay(state);
          }
        } else {
          // Session ended / paused — lift block
          removeOverlays();
        }
      });
    }

    // Guardian config toggle from service worker
    if (msg.source === 'ds-ext' && msg.type === 'GUARDIAN_SESSION_END') {
      removeOverlays();
    }
  });

  // ── Storage change listener — react to toggle switches ──────────────────────
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.ds_guardian_enabled || changes.ds_block_mode || changes.ds_timer) {
      removeOverlays();
      boot();
    }
  });

  boot();
})();
