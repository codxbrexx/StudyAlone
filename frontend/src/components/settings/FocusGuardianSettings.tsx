/**
 * FocusGuardianSettings.tsx — StudyAlone Focus Guardian Settings Card
 * Feature 18: Lets users control the Smart Focus Guardian distraction blocker
 * from within the web app settings. Syncs to the Chrome extension via
 * window.postMessage → content-bridge.js → service worker.
 */

import React, { useState, useEffect } from 'react';
import { Shield, ShieldOff, AlertTriangle } from 'lucide-react';

type BlockMode = 'soft' | 'hard';

interface GuardianState {
  enabled: boolean;
  mode: BlockMode;
}

const BLOCKED_SITES = [
  { label: 'instagram.com', desc: 'Reels feed' },
  { label: 'youtube.com/shorts', desc: 'Shorts' },
  { label: 'tiktok.com', desc: 'FYP scroll' },
  { label: 'twitter.com / x.com', desc: 'Timeline' },
  { label: 'reddit.com', desc: 'Front page' },
  { label: 'facebook.com', desc: 'News feed' },
];

// Sends a message through the content-bridge to the extension service worker
function syncToExtension(state: GuardianState) {
  try {
    window.postMessage(
      { source: 'sa-webapp', type: 'GUARDIAN_TOGGLE', ...state },
      window.location.origin
    );
  } catch {
    // Extension not installed or content-bridge not active
  }
}

// Persist state to localStorage as fallback (extension picks it up on install)
function persistState(state: GuardianState) {
  try {
    localStorage.setItem('sa_guardian_config', JSON.stringify(state));
  } catch {}
}

function loadState(): GuardianState {
  try {
    const raw = localStorage.getItem('sa_guardian_config');
    if (raw) return JSON.parse(raw) as GuardianState;
  } catch {}
  return { enabled: false, mode: 'soft' };
}

// iOS-style toggle matching the SettingsModal design tokens
const ToggleSwitch = ({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  id: string;
}) => (
  <button
    id={id}
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
      checked ? 'bg-[#7C3AED]' : 'bg-[#32383e]'
    }`}
    role="switch"
    aria-checked={checked}
    aria-label="Enable Focus Guardian"
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export function FocusGuardianSettings() {
  const [state, setState] = useState<GuardianState>(loadState);
  const [justSaved, setJustSaved] = useState(false);

  // On mount, also broadcast current state to extension in case it was missed
  useEffect(() => {
    syncToExtension(state);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function apply(next: Partial<GuardianState>) {
    const updated = { ...state, ...next };
    setState(updated);
    persistState(updated);
    syncToExtension(updated);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1600);
  }

  return (
    <div className="space-y-4 text-sm">
      {/* Header row */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-950/50 to-purple-900/20 border border-purple-800/30">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-900/40">
          {state.enabled ? (
            <Shield className="w-4 h-4 text-white" />
          ) : (
            <ShieldOff className="w-4 h-4 text-white/60" />
          )}
        </div>
        <div className="flex-1">
          <div className="font-bold text-white leading-tight">Smart Focus Guardian</div>
          <div className="text-xs text-white/45 mt-0.5">
            Block social reels and feeds during focus sessions
          </div>
        </div>
        <ToggleSwitch
          id="guardian-main-toggle"
          checked={state.enabled}
          onChange={(v) => apply({ enabled: v })}
        />
      </div>

      {/* Notice when disabled */}
      {!state.enabled && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#1a1d26] border border-white/8 text-white/40 text-xs leading-relaxed">
          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-500/60" />
          <span>
            Enable Focus Guardian to automatically block distracting social media feeds while a Pomodoro session is running.{' '}
            <strong className="text-white/55">Requires the StudyAlone Chrome Extension.</strong>
          </span>
        </div>
      )}

      {/* Config panel (shown when enabled) */}
      {state.enabled && (
        <div className="space-y-4">
          {/* Block mode */}
          <div>
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">
              Block Mode
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Soft Block */}
              <button
                id="guardian-mode-soft"
                type="button"
                onClick={() => apply({ mode: 'soft' })}
                className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all ${
                  state.mode === 'soft'
                    ? 'border-violet-500/70 bg-violet-950/40 text-violet-300'
                    : 'border-white/10 bg-white/4 text-white/40 hover:border-white/20'
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                </svg>
                <div className="text-center">
                  <div className="text-xs font-bold leading-tight">Soft Block</div>
                  <div className="text-[10px] opacity-60 mt-0.5">Hides feed with overlay</div>
                </div>
              </button>

              {/* Hard Block */}
              <button
                id="guardian-mode-hard"
                type="button"
                onClick={() => apply({ mode: 'hard' })}
                className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all ${
                  state.mode === 'hard'
                    ? 'border-red-500/60 bg-red-950/30 text-red-300'
                    : 'border-white/10 bg-white/4 text-white/40 hover:border-white/20'
                }`}
              >
                <Shield
                  className="w-4.5 h-4.5"
                />
                <div className="text-center">
                  <div className="text-xs font-bold leading-tight">Hard Block</div>
                  <div className="text-[10px] opacity-60 mt-0.5">Full page takeover</div>
                </div>
              </button>
            </div>
          </div>

          {/* Blocked sites */}
          <div>
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">
              Blocked Sites
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BLOCKED_SITES.map((site) => (
                <span
                  key={site.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-medium text-red-400/80 bg-red-950/25 border border-red-800/25"
                >
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="flex-shrink-0"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                  </svg>
                  {site.label}
                </span>
              ))}
            </div>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-800/20">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)] animate-pulse flex-shrink-0" />
            <span className="text-xs font-semibold text-emerald-400/80">
              Guardian active &mdash;{' '}
              {state.mode === 'hard' ? 'Hard Block' : 'Soft Block'} mode
            </span>
            {justSaved && (
              <span className="ml-auto text-[10px] text-emerald-400/60">Saved</span>
            )}
          </div>

          {/* Extension requirement note */}
          <div className="text-[10.5px] text-white/30 leading-relaxed">
            Focus Guardian is powered by the{' '}
            <strong className="text-white/45">StudyAlone Chrome Extension</strong>. Settings sync
            automatically when the extension is installed and active.
          </div>
        </div>
      )}
    </div>
  );
}
