import React, { useMemo, useState } from 'react';
import { Play, Pause, Square, Settings, Lock, Zap } from 'lucide-react';
import { GlassPanel, PanelHeaderButton } from './GlassPanel';
import { useRoomStore } from '@/store/useRoomStore';
import { formatTime } from '@/utils/formatTime';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

interface ModeOption {
  id: TimerMode;
  label: string;
  minutes: number;
}

interface GroupTimerPanelProps {
  /** False for members without timer permission — controls are hidden, not disabled. */
  canControl: boolean;
  /** Room timer settings, so durations come from the room rather than being hardcoded. */
  settings?: {
    focusDuration?: number;
    shortBreakDuration?: number;
    longBreakDuration?: number;
  };
  onOpenSettings?: () => void;
}

/**
 * The group timer, per FOCUSROOM_JOIN_UI.md §12–14: panel header with a settings control,
 * a large tabular numeral, the session mode as a status line, play/pause with reset, and
 * compact mode selectors along the bottom.
 *
 * Deliberately plain: the spec says not to animate the digits and to keep completion calm,
 * so there is no progress ring, no pulse and no celebration state.
 *
 * Permission is communicated up front through the header lock — the spec is explicit that
 * "permission failures [must not] appear only after a button click".
 */
export const GroupTimerPanel: React.FC<GroupTimerPanelProps> = ({
  canControl,
  settings: settingsProp,
  onOpenSettings,
}) => {
  // Narrow selectors: the per-second timer broadcast must not rerender tasks or chat.
  const timer = useRoomStore((s) => s.timer);
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const settings = settingsProp ?? activeRoom?.timerConfig;
  const startRoomTimer = useRoomStore((s) => s.startRoomTimer);
  const pauseRoomTimer = useRoomStore((s) => s.pauseRoomTimer);
  const resetRoomTimer = useRoomStore((s) => s.resetRoomTimer);

  const focusingCount = (activeRoom?.participants || []).filter((p) => p.status === 'focusing').length;
  const synergyMultiplier = focusingCount >= 5 ? '1.5x' : focusingCount >= 3 ? '1.35x' : focusingCount >= 2 ? '1.2x' : null;

  const modes: ModeOption[] = useMemo(
    () => [
      { id: 'focus', label: 'Focus time', minutes: settings?.focusDuration ?? 25 },
      { id: 'shortBreak', label: 'Short break', minutes: settings?.shortBreakDuration ?? 5 },
      { id: 'longBreak', label: 'Long break', minutes: settings?.longBreakDuration ?? 15 },
    ],
    [settings?.focusDuration, settings?.shortBreakDuration, settings?.longBreakDuration]
  );

  const [selectedMode, setSelectedMode] = useState<TimerMode>('focus');

  const { timeLeft, totalDuration, isActive } = timer;

  /**
   * The synced mode is derived from the broadcast duration rather than read from
   * `timer.mode`, because the server currently reports every session as "focus". Deriving
   * it from the duration is what keeps every participant's label in agreement.
   */
  const syncedMode = useMemo<TimerMode>(() => {
    const match = modes.find((m) => m.minutes * 60 === totalDuration);
    return match?.id ?? selectedMode;
  }, [modes, totalDuration, selectedMode]);

  const hasStarted = totalDuration > 0 && timeLeft < totalDuration;
  const isComplete = hasStarted && timeLeft === 0;
  const activeMode = hasStarted ? syncedMode : selectedMode;
  const displaySeconds = hasStarted
    ? timeLeft
    : (modes.find((m) => m.id === selectedMode)?.minutes ?? 25) * 60;

  // Status line copy, verbatim from the spec's state table (§13).
  const statusLine = isComplete
    ? 'Session complete'
    : isActive
      ? activeMode === 'focus'
        ? 'Focus session'
        : 'Break'
      : hasStarted
        ? 'Paused'
        : 'Ready to focus';

  const handlePrimary = () => {
    if (isActive) {
      pauseRoomTimer();
      return;
    }
    // Resuming sends no duration; the server keeps the existing timer and only unpauses.
    const resuming = hasStarted && !isComplete;
    startRoomTimer(
      resuming ? undefined : modes.find((m) => m.id === selectedMode)?.minutes,
      selectedMode
    );
  };

  const handleReset = () => {
    resetRoomTimer(modes.find((m) => m.id === selectedMode)?.minutes ?? 25);
  };

  const primaryLabel = isActive ? 'Pause' : hasStarted && !isComplete ? 'Resume' : 'Start';

  return (
    <GlassPanel
      title="Group timer"
      meta={
        !canControl ? (
          <span className="inline-flex items-center gap-1" title="Only the host can control this timer">
            <Lock className="w-3 h-3" aria-hidden="true" />
            <span>Host</span>
          </span>
        ) : undefined
      }
      action={
        canControl && onOpenSettings ? (
          <PanelHeaderButton icon={Settings} label="Timer settings" onClick={onOpenSettings} />
        ) : undefined
      }
      bodyClassName="overflow-visible"
    >
      <div className="px-4 pt-5 pb-4 flex flex-col items-center">
        {/* Digits are never animated (design system §Motion). */}
        <div
          role="timer"
          aria-live="off"
          className="font-mono text-[44px] leading-none font-semibold tabular-nums tracking-tight text-(--fr-text)"
        >
          {formatTime(displaySeconds)}
        </div>

        <p
          aria-live="polite"
          className="mt-2.5 text-[12px] font-medium text-(--fr-text-secondary)"
        >
          {statusLine}
        </p>

        {synergyMultiplier && (
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/40 text-[11px] font-semibold text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.25)] animate-fade-in">
            <Zap className="w-3 h-3 text-amber-400 fill-amber-400 animate-pulse" />
            <span>⚡ {synergyMultiplier} Synergy Active</span>
            <span className="text-[10px] text-white/50 font-normal">({focusingCount} focusing)</span>
          </div>
        )}

        {canControl ? (
          <div className="mt-4 flex items-center gap-2.5">
            {hasStarted && (
              <button
                type="button"
                onClick={handleReset}
                title="Reset timer"
                aria-label="Reset timer"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-(--fr-border) text-(--fr-text-secondary) hover:text-(--fr-text) hover:border-(--fr-border-hover) transition-colors duration-(--fr-hover) cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handlePrimary}
              aria-label={primaryLabel}
              className="h-10 min-w-[104px] px-5 inline-flex items-center justify-center gap-2 rounded-full bg-(--fr-accent) hover:bg-(--fr-accent-strong) text-[#0b0f13] text-[13px] font-semibold transition-colors duration-(--fr-hover) cursor-pointer"
            >
              {isActive ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{primaryLabel}</span>
            </button>
          </div>
        ) : (
          <p className="mt-4 text-[11px] text-(--fr-text-muted)">
            The host controls this timer.
          </p>
        )}
      </div>

      {/* Compact mode selectors (§12). Locked while a session is running so the group's
          synced session cannot be switched out from under it. */}
      {canControl && (
        <div className="px-3 pb-3 flex items-center gap-1.5">
          {modes.map((mode) => {
            const isSelected = mode.id === activeMode;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSelectedMode(mode.id)}
                disabled={hasStarted && !isComplete}
                aria-pressed={isSelected}
                className={`flex-1 h-8 rounded-(--fr-radius-sm) text-[11px] font-medium transition-colors duration-(--fr-hover) disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? 'bg-white/10 text-(--fr-text) border border-(--fr-border-hover)'
                    : 'text-(--fr-text-secondary) border border-transparent hover:bg-white/5 hover:text-(--fr-text) cursor-pointer'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      )}
    </GlassPanel>
  );
};
