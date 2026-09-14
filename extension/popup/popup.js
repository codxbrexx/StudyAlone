/**
 * popup.js — DeepStudy Extension Popup v2.4 (Dashboard & Focus Studio)
 * Fully aligned with DeepStudy Web Dashboard UI & Design Tokens.
 */

import { API_BASE, APP_URL } from '../config.js';

// ── State ─────────────────────────────────────────────────────────────────────
let currentMode    = 'focus';
let totalSeconds   = 25 * 60;
let currentSeconds = totalSeconds;
let isRunning      = false;
let activeTag      = '';
let activeFilter   = 'all';
let tasks          = [];

const RING_RADIUS = 54;
const RING_CIRC   = 2 * Math.PI * RING_RADIUS; // 339.29

// ── Web Audio Ambient Sound Engine ────────────────────────────────────────────
class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseNode = null;
    this.gainNode = null;
    this.filterNode = null;
    this.isPlaying = false;
    this.currentPreset = 'rain';
    this.volume = 0.5;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (this.currentPreset === 'rain') {
        // Brown noise + random rain droplet spikes
        lastOut = (lastOut + 0.02 * white) / 1.02;
        const droplet = Math.random() > 0.992 ? (Math.random() * 0.4) : 0;
        data[i] = (lastOut * 2.8 + droplet);
      } else if (this.currentPreset === 'pink') {
        // Pink noise approximation
        lastOut = (lastOut + 0.05 * white) / 1.05;
        data[i] = lastOut * 2.5;
      } else {
        // Coffeehouse ambient noise (filtered broadband)
        lastOut = (lastOut + 0.08 * white) / 1.08;
        data[i] = lastOut * 2.0;
      }
    }
    return buffer;
  }

  play() {
    this.init();
    this.stop();

    const buffer = this.createNoiseBuffer();
    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = buffer;
    this.noiseNode.loop = true;

    this.filterNode = this.ctx.createBiquadFilter();
    if (this.currentPreset === 'rain') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 850;
    } else if (this.currentPreset === 'pink') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 600;
    } else {
      this.filterNode.type = 'bandpass';
      this.filterNode.frequency.value = 1100;
    }

    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(this.volume * 0.35, this.ctx.currentTime);

    this.noiseNode.connect(this.filterNode);
    this.filterNode.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);

    this.noiseNode.start(0);
    this.isPlaying = true;
  }

  stop() {
    if (this.noiseNode) {
      try { this.noiseNode.stop(0); } catch {}
      this.noiseNode.disconnect();
      this.noiseNode = null;
    }
    this.isPlaying = false;
  }

  setVolume(val) {
    this.volume = val;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(this.volume * 0.35, this.ctx.currentTime);
    }
  }

  setPreset(preset) {
    this.currentPreset = preset;
    if (this.isPlaying) {
      this.play();
    }
  }
}

const soundEngine = new AmbientSoundEngine();

// ── DOM References ────────────────────────────────────────────────────────────
const elLoadingBar   = document.getElementById('loading-bar');
const elToast        = document.getElementById('toast');
const elAuthBanner   = document.getElementById('auth-banner');
const elUserDisplay  = document.getElementById('user-display-name');
const elDisplay      = document.getElementById('timer-display');
const elStatusSub    = document.getElementById('timer-status-sub');
const elRingFg       = document.getElementById('ring-fg');
const elIconPlay     = document.getElementById('icon-play');
const elIconPause    = document.getElementById('icon-pause');
const elTagInput     = document.getElementById('tag-input');
const elActiveTask   = document.getElementById('active-task-name');
const elTaskList     = document.getElementById('task-list');
const elTaskForm     = document.getElementById('task-form');
const elTaskInput    = document.getElementById('task-input');
const elTaskPriority = document.getElementById('task-priority');
const elTaskCategory = document.getElementById('task-category');
const elStatSessions = document.getElementById('stat-sessions');
const elStatStreak   = document.getElementById('stat-streak');
const elStatXp       = document.getElementById('stat-xp');
const elKpiTasksDone = document.getElementById('kpi-tasks-done');
const elNotesArea    = document.getElementById('notes-textarea');
const elNotesStatus  = document.getElementById('notes-status');
const elNotesChars   = document.getElementById('notes-char-count');
const elSoundVolume  = document.getElementById('sound-volume');
const elVolDisplay   = document.getElementById('vol-display');
const elBtnToggleSnd = document.getElementById('btn-toggle-sound');
const elSoundBtnText = document.getElementById('sound-btn-text');

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setupTabs();
  setupTimerControls();
  setupTaskEvents();
  setupNotes();
  setupSounds();
  setupHeaderButtons();
  setupGuardian();

  // Load user and sync state
  await checkAuthAndLoadProfile();
  await Promise.all([syncTimerState(), loadTasks(), loadStats()]);

  // Start local second tick
  setInterval(tickLocalTimer, 1000);
});

// ── Toast Helper ──────────────────────────────────────────────────────────────
function showToast(msg) {
  if (!elToast) return;
  elToast.textContent = msg;
  elToast.classList.add('show');
  setTimeout(() => elToast.classList.remove('show'), 2200);
}

// ── Tabs Switching ────────────────────────────────────────────────────────────
function setupTabs() {
  const tabButtons = document.querySelectorAll('.nav-tab');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      tabButtons.forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `tab-${targetTab}`);
        pane.classList.toggle('hidden', pane.id !== `tab-${targetTab}`);
      });
    });
  });
}

// ── Header Actions ────────────────────────────────────────────────────────────
function setupHeaderButtons() {
  document.getElementById('btn-open-app')?.addEventListener('click', () => {
    chrome.tabs.create({ url: `${APP_URL}/dashboard` });
  });

  document.getElementById('btn-side-panel')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
  });

  document.getElementById('btn-quick-sound')?.addEventListener('click', () => {
    if (soundEngine.isPlaying) {
      soundEngine.stop();
      elSoundBtnText.textContent = '▶ Play Soundscape';
      elBtnToggleSnd.classList.remove('playing');
      showToast('Ambient sound paused');
    } else {
      soundEngine.play();
      elSoundBtnText.textContent = '❚❚ Pause Soundscape';
      elBtnToggleSnd.classList.add('playing');
      showToast('Rainfall soundscape active');
    }
  });

  document.getElementById('btn-login-banner')?.addEventListener('click', () => {
    chrome.tabs.create({ url: `${APP_URL}/login` });
  });

  // Hub Links in Dashboard tab
  document.getElementById('link-rooms')?.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: `${APP_URL}/rooms` });
  });
  document.getElementById('link-ai')?.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: `${APP_URL}/study` });
  });
  document.getElementById('link-analytics')?.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: `${APP_URL}/analytics` });
  });
}

// ── Auth & Profile ────────────────────────────────────────────────────────────
async function checkAuthAndLoadProfile() {
  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (!ds_token) {
    if (elAuthBanner) elAuthBanner.classList.remove('hidden');
    if (elUserDisplay) elUserDisplay.textContent = 'Guest Mode';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${ds_token}` },
    });
    if (res.ok) {
      const user = await res.json();
      if (elUserDisplay) elUserDisplay.textContent = user.name || user.email || 'Connected';
      if (elAuthBanner) elAuthBanner.classList.add('hidden');
    } else {
      if (elAuthBanner) elAuthBanner.classList.remove('hidden');
    }
  } catch {
    // Offline mode
    if (elUserDisplay) elUserDisplay.textContent = 'Local Mode';
  }
}

// ── Timer Sync & Local Tick ───────────────────────────────────────────────────
async function syncTimerState() {
  try {
    const state = await chrome.runtime.sendMessage({ type: 'GET_TIMER' });
    if (state) {
      currentMode    = state.mode || 'focus';
      totalSeconds   = state.totalSeconds || 25 * 60;
      currentSeconds = state.remaining ?? totalSeconds;
      isRunning      = state.running || false;
      activeTag      = state.tag || '';
      if (elTagInput) elTagInput.value = activeTag;
    }
  } catch {}

  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.mode === currentMode);
  });

  updateTimerDisplay();
  updatePlayPauseUI();
}

function tickLocalTimer() {
  if (!isRunning) return;
  if (currentSeconds > 0) {
    currentSeconds--;
    updateTimerDisplay();
  } else {
    isRunning = false;
    updatePlayPauseUI();
    showToast(currentMode === 'focus' ? 'Focus session finished!' : 'Break complete!');
  }
}

function updateTimerDisplay() {
  const mins = Math.floor(currentSeconds / 60);
  const secs = currentSeconds % 60;
  if (elDisplay) {
    elDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  if (elStatusSub) {
    elStatusSub.textContent = isRunning ? 'In Progress' : 'Paused';
  }

  // Ring offset calculation
  if (elRingFg) {
    const offset = RING_CIRC - (currentSeconds / totalSeconds) * RING_CIRC;
    elRingFg.style.strokeDashoffset = offset;
  }
}

function updatePlayPauseUI() {
  if (isRunning) {
    elIconPlay.classList.add('hidden');
    elIconPause.classList.remove('hidden');
  } else {
    elIconPlay.classList.remove('hidden');
    elIconPause.classList.add('hidden');
  }
}

function setupTimerControls() {
  // Mode selection
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', async () => {
      currentMode  = tab.dataset.mode;
      totalSeconds = parseInt(tab.dataset.seconds, 10);
      currentSeconds = totalSeconds;
      isRunning = false;

      document.querySelectorAll('.mode-tab').forEach(t => t.classList.toggle('active', t === tab));
      updateTimerDisplay();
      updatePlayPauseUI();

      await chrome.runtime.sendMessage({
        type: 'TIMER_RESET',
        mode: currentMode,
        totalSeconds,
      }).catch(() => {});
    });
  });

  // Play / Pause button
  document.getElementById('btn-play-pause')?.addEventListener('click', async () => {
    isRunning = !isRunning;
    updatePlayPauseUI();

    if (isRunning) {
      await chrome.runtime.sendMessage({
        type: 'TIMER_START',
        mode: currentMode,
        totalSeconds: currentSeconds,
        tag: elTagInput?.value || '',
      }).catch(() => {});
      showToast('⏱️ Timer started');
    } else {
      await chrome.runtime.sendMessage({ type: 'TIMER_PAUSE' }).catch(() => {});
      showToast('⏸️ Timer paused');
    }
  });

  // Reset button
  document.getElementById('btn-reset')?.addEventListener('click', async () => {
    isRunning = false;
    currentSeconds = totalSeconds;
    updateTimerDisplay();
    updatePlayPauseUI();
    await chrome.runtime.sendMessage({
      type: 'TIMER_RESET',
      mode: currentMode,
      totalSeconds,
    }).catch(() => {});
    showToast('↺ Timer reset');
  });

  // Skip button
  document.getElementById('btn-skip')?.addEventListener('click', () => {
    const nextMode = currentMode === 'focus' ? 'short' : 'focus';
    const nextSecs = nextMode === 'focus' ? 1500 : 300;
    const targetTab = document.querySelector(`.mode-tab[data-mode="${nextMode}"]`);
    if (targetTab) targetTab.click();
    showToast(`Switched to ${nextMode === 'focus' ? 'Focus' : 'Break'}`);
  });

  // +5m and -5m quick buttons
  document.getElementById('btn-add-time')?.addEventListener('click', () => {
    currentSeconds += 300;
    totalSeconds += 300;
    updateTimerDisplay();
    showToast('+5 Minutes added');
  });

  document.getElementById('btn-sub-time')?.addEventListener('click', () => {
    if (currentSeconds > 300) {
      currentSeconds -= 300;
      totalSeconds = Math.max(300, totalSeconds - 300);
      updateTimerDisplay();
      showToast('-5 Minutes subtracted');
    }
  });

  // Tag input change
  elTagInput?.addEventListener('input', () => {
    chrome.storage.local.set({ ds_current_tag: elTagInput.value });
  });
}

// ── Tasks Manager ─────────────────────────────────────────────────────────────
async function loadTasks() {
  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (ds_token) {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        headers: { Authorization: `Bearer ${ds_token}` },
      });
      if (res.ok) {
        const data = await res.json();
        tasks = Array.isArray(data) ? data : (data.tasks || []);
        renderTasks();
        return;
      }
    } catch {}
  }

  // Local storage fallback
  const { ds_local_tasks } = await chrome.storage.local.get('ds_local_tasks');
  tasks = ds_local_tasks || [
    { id: 1, title: 'Read chapter 4 methodology', priority: 'high', category: 'Study', done: true },
    { id: 2, title: 'Synthesize research paper findings', priority: 'high', category: 'Research', done: false },
    { id: 3, title: 'Complete Calculus III assignment', priority: 'medium', category: 'Study', done: false },
    { id: 4, title: '30-minute flashcard repetition', priority: 'low', category: 'Study', done: false },
  ];
  renderTasks();
}

function renderTasks() {
  if (!elTaskList) return;
  elTaskList.innerHTML = '';

  const isTaskDone = (t) => Boolean(t.isCompleted ?? t.done ?? (t.status === 'done' || t.status === 'completed'));

  const filtered = tasks.filter(t => {
    const done = isTaskDone(t);
    if (activeFilter === 'todo') return !done;
    if (activeFilter === 'done') return done;
    return true;
  });

  document.getElementById('count-all').textContent = tasks.length;
  const doneCount = tasks.filter(isTaskDone).length;
  if (elKpiTasksDone) elKpiTasksDone.textContent = `${doneCount} / ${tasks.length}`;

  // Update active task title in timer view
  const topActive = tasks.find(t => !isTaskDone(t));
  if (elActiveTask) {
    elActiveTask.textContent = topActive ? topActive.title : 'General Focus Session';
  }

  if (filtered.length === 0) {
    elTaskList.innerHTML = '<li class="task-empty">No tasks found. Click + Add to create one!</li>';
    return;
  }

  filtered.forEach(task => {
    const taskId = task._id || task.id;
    const isDone = isTaskDone(task);
    const li = document.createElement('li');
    li.className = `task-item ${isDone ? 'completed' : ''}`;

    li.innerHTML = `
      <div class="task-left">
        <div class="task-chk">
          ${isDone ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <span class="task-title" title="${task.title}">${task.title}</span>
      </div>
      <div class="task-badges">
        <span class="badge-cat">${task.category || 'Study'}</span>
        <span class="badge-pri ${task.priority || 'medium'}">${task.priority || 'med'}</span>
        <button class="btn-del-task" title="Delete">✕</button>
      </div>
    `;

    // Toggle check
    li.querySelector('.task-chk').addEventListener('click', () => toggleTask(taskId));
    li.querySelector('.task-title').addEventListener('click', () => toggleTask(taskId));

    // Delete
    li.querySelector('.btn-del-task').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(taskId);
    });

    elTaskList.appendChild(li);
  });
}

async function toggleTask(id) {
  const targetTask = tasks.find(t => (t._id || t.id) === id);
  if (!targetTask) return;

  const currentDone = Boolean(targetTask.isCompleted ?? targetTask.done ?? (targetTask.status === 'done' || targetTask.status === 'completed'));
  const nextDone = !currentDone;

  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (ds_token && (targetTask._id || String(id).length === 24)) {
    try {
      await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ds_token}`,
        },
        body: JSON.stringify({ isCompleted: nextDone }),
      });
    } catch (err) {
      console.warn('Backend task update failed:', err);
    }
  }

  tasks = tasks.map(t => {
    if ((t._id || t.id) === id) {
      return {
        ...t,
        isCompleted: nextDone,
        done: nextDone,
        status: nextDone ? 'completed' : 'todo',
      };
    }
    return t;
  });

  chrome.storage.local.set({ ds_local_tasks: tasks });
  renderTasks();
  showToast('Task updated');
}

async function deleteTask(id) {
  const targetTask = tasks.find(t => (t._id || t.id) === id);

  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (ds_token && targetTask && (targetTask._id || String(id).length === 24)) {
    try {
      await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${ds_token}`,
        },
      });
    } catch (err) {
      console.warn('Backend task delete failed:', err);
    }
  }

  tasks = tasks.filter(t => (t._id || t.id) !== id);
  chrome.storage.local.set({ ds_local_tasks: tasks });
  renderTasks();
  showToast('Task deleted');
}

function setupTaskEvents() {
  // Filter pills
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p === pill));
      renderTasks();
    });
  });

  // Toggle Form
  document.getElementById('btn-toggle-task-form')?.addEventListener('click', () => {
    elTaskForm?.classList.toggle('hidden');
    if (!elTaskForm?.classList.contains('hidden')) {
      elTaskInput?.focus();
    }
  });

  document.getElementById('btn-cancel-task')?.addEventListener('click', () => {
    elTaskForm?.classList.add('hidden');
  });

  // Submit Form
  elTaskForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = elTaskInput?.value.trim();
    if (!title) return;

    const priority = elTaskPriority?.value || 'medium';
    const category = elTaskCategory?.value || 'Study';

    const { ds_token } = await chrome.storage.local.get('ds_token');
    if (ds_token) {
      try {
        const res = await fetch(`${API_BASE}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ds_token}` },
          body: JSON.stringify({ title, priority, category }),
        });
        if (res.ok) {
          const created = await res.json();
          tasks.unshift(created);
          elTaskInput.value = '';
          elTaskForm.classList.add('hidden');
          renderTasks();
          showToast('Task added to checklist');
          return;
        }
      } catch (err) {
        console.warn('Backend task create failed:', err);
      }
    }

    const newTask = {
      id: Date.now(),
      title,
      priority,
      category,
      done: false,
    };

    tasks.unshift(newTask);
    chrome.storage.local.set({ ds_local_tasks: tasks });
    elTaskInput.value = '';
    elTaskForm.classList.add('hidden');
    renderTasks();
    showToast('Task added to checklist');
  });
}

// ── Stats (KPIs) ──────────────────────────────────────────────────────────────
async function loadStats() {
  const { ds_token } = await chrome.storage.local.get('ds_token');
  if (!ds_token) return;

  try {
    const [analyticsRes, xpRes] = await Promise.allSettled([
      fetch(`${API_BASE}/analytics/today`, {
        headers: { Authorization: `Bearer ${ds_token}` },
      }),
      fetch(`${API_BASE}/xp/me`, {
        headers: { Authorization: `Bearer ${ds_token}` },
      }),
    ]);

    if (analyticsRes.status === 'fulfilled' && analyticsRes.value.ok) {
      const analyticsData = await analyticsRes.value.json();
      if (elStatSessions) {
        elStatSessions.textContent = String(analyticsData.sessionCount ?? 0);
      }
    }

    if (xpRes.status === 'fulfilled' && xpRes.value.ok) {
      const xpData = await xpRes.value.json();
      if (elStatStreak) {
        elStatStreak.textContent = String(xpData.currentStreak ?? 0);
      }
      if (elStatXp) {
        elStatXp.textContent = String(xpData.dailyXP ?? 0);
      }
    }
  } catch (err) {
    console.warn('Failed to fetch stats:', err);
  }
}

// ── Notes (Scratchpad) ────────────────────────────────────────────────────────
function setupNotes() {
  if (!elNotesArea) return;

  chrome.storage.local.get('ds_scratchpad', ({ ds_scratchpad }) => {
    if (ds_scratchpad) {
      elNotesArea.value = ds_scratchpad;
      updateCharCount(ds_scratchpad.length);
    } else {
      const defaultNotes = "• Focus Block 1: Review chapter 4 methodology\n• Synthesize findings for tomorrow's seminar\n• Key formula: R = V / I";
      elNotesArea.value = defaultNotes;
      updateCharCount(defaultNotes.length);
    }
  });

  let timeout = null;
  elNotesArea.addEventListener('input', () => {
    updateCharCount(elNotesArea.value.length);
    if (elNotesStatus) elNotesStatus.textContent = 'Saving…';
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      chrome.storage.local.set({ ds_scratchpad: elNotesArea.value }, () => {
        if (elNotesStatus) elNotesStatus.textContent = 'Auto-saved';
      });
    }, 400);
  });

  document.getElementById('btn-clear-notes')?.addEventListener('click', () => {
    if (confirm('Clear scratchpad notes?')) {
      elNotesArea.value = '';
      chrome.storage.local.remove('ds_scratchpad');
      updateCharCount(0);
      showToast('Notes cleared');
    }
  });

  document.getElementById('btn-copy-notes')?.addEventListener('click', () => {
    navigator.clipboard.writeText(elNotesArea.value).then(() => {
      showToast('Copied to clipboard');
    });
  });
}

function updateCharCount(n) {
  if (elNotesChars) elNotesChars.textContent = `${n} characters`;
}

// ── Spatial Audio Sounds ──────────────────────────────────────────────────────
function setupSounds() {
  document.querySelectorAll('.sound-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.sound-card').forEach(c => {
        c.classList.remove('active');
        c.querySelector('.sound-state-pill').textContent = 'Ready';
      });
      card.classList.add('active');
      card.querySelector('.sound-state-pill').textContent = 'Active';

      const soundType = card.dataset.sound;
      soundEngine.setPreset(soundType);
      showToast(`Selected: ${card.querySelector('.sound-name').textContent}`);
    });
  });

  elSoundVolume?.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    if (elVolDisplay) elVolDisplay.textContent = `${val}%`;
    soundEngine.setVolume(val / 100);
  });

  elBtnToggleSnd?.addEventListener('click', () => {
    if (soundEngine.isPlaying) {
      soundEngine.stop();
      elSoundBtnText.textContent = '\u25b6 Play Soundscape';
      elBtnToggleSnd.classList.remove('playing');
      showToast('Audio paused');
    } else {
      soundEngine.play();
      elSoundBtnText.textContent = '\u275a\u275a Pause Soundscape';
      elBtnToggleSnd.classList.add('playing');
      showToast('Soundscape playing');
    }
  });
}

// ── Feature 18: Focus Guardian Tab ────────────────────────────────────────────
function setupGuardian() {
  const masterToggle     = document.getElementById('guardian-master-toggle');
  const disabledNotice   = document.getElementById('guardian-disabled-notice');
  const guardianConfig   = document.getElementById('guardian-config');
  const modeInputs       = document.querySelectorAll('input[name="guardian-mode"]');
  const statusText       = document.getElementById('guardian-status-text');

  if (!masterToggle) return;

  // Load persisted state from storage
  chrome.storage.local.get(['ds_guardian_enabled', 'ds_block_mode'], (result) => {
    const enabled = result.ds_guardian_enabled ?? false;
    const mode    = result.ds_block_mode ?? 'soft';

    masterToggle.checked = enabled;
    applyGuardianUI(enabled, mode);

    // Set the correct radio
    modeInputs.forEach(input => {
      input.checked = input.value === mode;
    });
  });

  // Master toggle handler
  masterToggle.addEventListener('change', () => {
    const enabled = masterToggle.checked;
    const mode = document.querySelector('input[name="guardian-mode"]:checked')?.value ?? 'soft';
    persistGuardian(enabled, mode);
    applyGuardianUI(enabled, mode);
    showToast(enabled ? 'Focus Guardian enabled' : 'Focus Guardian disabled');
  });

  // Mode radio handlers
  modeInputs.forEach(input => {
    input.addEventListener('change', () => {
      if (!masterToggle.checked) return;
      const mode = input.value;
      persistGuardian(true, mode);
      updateStatusText(mode, statusText);
      showToast(`Block mode: ${mode === 'hard' ? 'Hard Block' : 'Soft Block'}`);
    });
  });

  function applyGuardianUI(enabled, mode) {
    if (enabled) {
      disabledNotice?.classList.add('hidden');
      guardianConfig?.classList.remove('hidden');
    } else {
      disabledNotice?.classList.remove('hidden');
      guardianConfig?.classList.add('hidden');
    }
    updateStatusText(mode, statusText);
  }

  function updateStatusText(mode, el) {
    if (!el) return;
    el.textContent = `Guardian active \u2014 ${mode === 'hard' ? 'Hard Block' : 'Soft Block'}`;
  }

  function persistGuardian(enabled, mode) {
    // Persist to storage
    chrome.storage.local.set({ ds_guardian_enabled: enabled, ds_block_mode: mode });
    // Notify service worker (which will broadcast to content scripts)
    chrome.runtime.sendMessage({ type: 'GUARDIAN_TOGGLE', enabled, mode }, () => {
      if (chrome.runtime.lastError) { /* SW waking */ }
    });
  }
}
