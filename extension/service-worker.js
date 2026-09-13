/**
 * service-worker.js — DeepStudy Extension Background Service Worker
 * MV3 compliant. All state persisted to chrome.storage (never global variables).
 * Uses chrome.alarms for timer ticks (survives SW termination).
 */

import { API_BASE, APP_TAB_PATTERNS } from './config.js';
import { EXT_TO_BACKEND } from './timerModes.js';

// ─── Constants ────────────────────────────────────────────────────────────────
const ALARM_TICK   = 'ds-timer-tick';
const CTX_MENU_ADD = 'ds-add-task';

// ─── Startup: register context menu ──────────────────────────────────────────
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CTX_MENU_ADD,
    title: 'Add to DeepStudy Tasks',
    contexts: ['selection'],
  });

  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
});

// ─── Context menu handler ─────────────────────────────────────────────────────
chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== CTX_MENU_ADD) return;
  const title = (info.selectionText || '').slice(0, 200).trim();
  if (!title) return;

  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (!ds_token) {
    showNotification('ds-auth', 'DeepStudy — Login Required', 'Please open DeepStudy to log in first.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ds_token}` },
      body: JSON.stringify({ title, priority: 'medium', status: 'todo' }),
    });
    if (res.ok) {
      showNotification('ds-task-added', 'Task Added ✅', `"${title.slice(0, 60)}" added to DeepStudy.`);
    } else {
      showNotification('ds-task-err', 'DeepStudy Error', 'Could not add task. Please try again.');
    }
  } catch {
    showNotification('ds-net-err', 'DeepStudy — Network Error', 'Could not reach the server.');
  }
});

// ─── Timer alarm: tick every second ──────────────────────────────────────────
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_TICK) {
    const state = await getTimerState();
    if (!state.running) return;

    const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    const remaining = state.totalSeconds - elapsed;

    if (remaining <= 0) {
      // Timer finished
      await chrome.alarms.clear(ALARM_TICK);
      const finishedState = { ...state, running: false, remaining: 0 };
      await setTimerState(finishedState);
      await updateBadge('');
      await broadcastToWebApp(finishedState);
      showNotification(
        'ds-timer-done',
        'DeepStudy — Session Complete!',
        `Great focus session! Take a ${state.mode === 'focus' ? '5-minute' : 'short'} break.`
      );
      // Auto-log the session to the backend
      const { ds_token } = await chrome.storage.local.get('ds_token');
      if (ds_token) {
        const backendType = EXT_TO_BACKEND[state.mode] || 'focus';
        await fetch(`${API_BASE}/sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ds_token}` },
          body: JSON.stringify({
            duration: state.totalSeconds,
            type: backendType,
            tag: state.tag || 'Extension',
          }),
        }).catch(() => {}); // non-critical — best effort
      }
    } else {
      await setTimerState({ ...state, remaining });
      await updateBadge(formatBadge(remaining));
    }
  }
});

// ─── Messages from popup / sidepanel ─────────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    switch (msg.type) {
      case 'TIMER_START': {
        const { totalSeconds, mode, tag } = msg;
        const state = { running: true, startedAt: Date.now(), totalSeconds, remaining: totalSeconds, mode, tag };
        await setTimerState(state);
        await chrome.alarms.clear(ALARM_TICK);
        chrome.alarms.create(ALARM_TICK, { periodInMinutes: 1 / 60 }); // every second
        await updateBadge(formatBadge(totalSeconds));
        await broadcastToWebApp(state);
        sendResponse({ ok: true });
        break;
      }
      case 'TIMER_PAUSE': {
        const state = await getTimerState();
        if (!state.running) { sendResponse({ ok: false }); return; }
        await chrome.alarms.clear(ALARM_TICK);
        const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
        const pausedState = { ...state, running: false, remaining: Math.max(0, state.totalSeconds - elapsed) };
        await setTimerState(pausedState);
        await updateBadge('❚❚');
        await broadcastToWebApp(pausedState);
        sendResponse({ ok: true });
        break;
      }
      case 'TIMER_RESUME': {
        const state = await getTimerState();
        if (state.running) { sendResponse({ ok: false }); return; }
        const resumedState = { ...state, running: true, startedAt: Date.now(), totalSeconds: state.remaining };
        await setTimerState(resumedState);
        await chrome.alarms.clear(ALARM_TICK);
        chrome.alarms.create(ALARM_TICK, { periodInMinutes: 1 / 60 });
        await updateBadge(formatBadge(state.remaining));
        await broadcastToWebApp(resumedState);
        sendResponse({ ok: true });
        break;
      }
      case 'TIMER_RESET': {
        await chrome.alarms.clear(ALARM_TICK);
        const resetState = { running: false, remaining: msg.totalSeconds, totalSeconds: msg.totalSeconds, mode: msg.mode, tag: msg.tag || '' };
        await setTimerState(resetState);
        await updateBadge('');
        await broadcastToWebApp(resetState);
        sendResponse({ ok: true });
        break;
      }
      case 'GET_TIMER': {
        const state = await getTimerState();
        if (state.running) {
          const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
          state.remaining = Math.max(0, state.totalSeconds - elapsed);
        }
        sendResponse(state);
        break;
      }
      case 'OPEN_SIDE_PANEL': {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) await chrome.sidePanel.open({ windowId: tab.windowId });
        sendResponse({ ok: true });
        break;
      }
      default:
        sendResponse({ ok: false, error: 'Unknown message type' });
    }
  })();
  return true; // keep channel open for async
});

// ─── Token sync: listens for token written by content-bridge.js ──────────────
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.ds_token) {
    console.log('[DeepStudy] Auth token updated from web app.');
  }
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
async function getTimerState() {
  const { ds_timer = {} } = await chrome.storage.local.get('ds_timer');
  return {
    running: false,
    startedAt: 0,
    totalSeconds: 25 * 60,
    remaining: 25 * 60,
    mode: 'focus',
    tag: '',
    ...ds_timer,
  };
}

async function setTimerState(state) {
  await chrome.storage.local.set({ ds_timer: state });
}

async function broadcastToWebApp(state) {
  try {
    const tabs = await chrome.tabs.query({ url: APP_TAB_PATTERNS });
    for (const tab of tabs) {
      if (tab.id != null) {
        chrome.tabs.sendMessage(tab.id, {
          source: 'ds-ext',
          type: 'TIMER_STATE',
          state,
        }).catch(() => {});
      }
    }
  } catch {}
}

async function updateBadge(text) {
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: text ? '#6E36E4' : '#00000000' });
}

function formatBadge(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m > 99) return `${m}m`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function showNotification(id, title, message) {
  const iconUrl = await getIconDataUrl();
  chrome.notifications.create(id, {
    type: 'basic',
    iconUrl,
    title,
    message,
    requireInteraction: false,
  });
}

/** Generates a purple icon data URL at runtime (no file dependency for notifications) */
async function getIconDataUrl() {
  const { ds_icon_url } = await chrome.storage.local.get('ds_icon_url');
  if (ds_icon_url) return ds_icon_url;

  // Generate via OffscreenCanvas and cache
  const canvas = new OffscreenCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, '#8B5CF6');
  grad.addColorStop(1, '#6E36E4');
  ctx.beginPath();
  ctx.arc(64, 64, 64, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Red tomato body
  const tGrad = ctx.createRadialGradient(51, 51, 5, 64, 68, 36);
  tGrad.addColorStop(0, '#FF6B6B');
  tGrad.addColorStop(1, '#E53E3E');
  ctx.beginPath();
  ctx.arc(64, 68, 36, 0, Math.PI * 2);
  ctx.fillStyle = tGrad;
  ctx.fill();

  // Green stem
  ctx.fillStyle = '#48BB78';
  ctx.fillRect(60, 27, 8, 14);
  ctx.beginPath();
  ctx.arc(64, 27, 4, 0, Math.PI * 2);
  ctx.fill();

  const blob = await canvas.convertToBlob();
  const url = await blobToDataUrl(blob);
  await chrome.storage.local.set({ ds_icon_url: url });
  return url;
}

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}
