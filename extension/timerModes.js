/**
 * timerModes.js — Shared timer mode mappings between Extension, Web App, and Backend.
 */

// Extension mode <-> Backend session type
export const EXT_TO_BACKEND = {
  focus: 'focus',
  short: 'shortBreak',
  long: 'longBreak',
};

export const BACKEND_TO_EXT = {
  focus: 'focus',
  shortBreak: 'short',
  longBreak: 'long',
};

// Extension mode <-> Web App Zustand store mode
export const EXT_TO_STORE = {
  focus: 'pomodoro',
  short: 'short-break',
  long: 'long-break',
};

export const STORE_TO_EXT = {
  pomodoro: 'focus',
  'short-break': 'short',
  'long-break': 'long',
};
