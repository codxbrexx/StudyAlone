/**
 * config.js — Central configuration for DeepStudy Chrome Extension.
 * Single source of truth for backend endpoints and web app origins.
 */

export const API_BASE = 'http://localhost:5000/api';
export const APP_URL = 'http://localhost:5173';

export const APP_ORIGINS = [
  'http://localhost:5173',
  'https://studyalone.app',
];

export const APP_TAB_PATTERNS = [
  'http://localhost:5173/*',
  'https://studyalone.app/*',
];
