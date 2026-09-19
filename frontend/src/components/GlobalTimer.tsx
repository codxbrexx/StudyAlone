import { useEffect, useRef } from 'react';
import { useTimerStore } from '@/store/useTimerStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { RetrospectiveModal } from '@/components/session/RetrospectiveModal';
import { toast } from 'sonner';

export function GlobalTimer() {
  const {
    isActive,
    timeLeft,
    mode,
    setIsActive,
    totalDuration,
    setTotalDuration,
    setTimeLeft,
    countdownDeadline,
    setCountdownDeadline,
    setMode,
    selectedTag,
    selectedTaskId,
  } = useTimerStore();

  const { settings } = useSettingsStore();
  const { addSession } = useHistoryStore();
  const previousConfig = useRef({ mode, duration: 0 });

  // Audio ref for background sound
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.src =
      'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTxvT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT19vT18=';
    audioRef.current = audio;
  }, []);

  // Bi-directional Chrome Extension synchronization
  useEffect(() => {
    const unsubStore = useTimerStore.getState?.()?.subscribeToExtension?.() ?? (() => {});

    const handleExtensionMessage = (event: MessageEvent) => {
      if (
        event.data &&
        event.data.source === 'ds-ext' &&
        event.data.type === 'TIMER_STATE' &&
        event.data.state
      ) {
        useTimerStore.getState?.()?.syncFromExtension?.(event.data.state);
      }
    };

    window.addEventListener('message', handleExtensionMessage);

    return () => {
      unsubStore();
      window.removeEventListener('message', handleExtensionMessage);
    };
  }, []);

  // Sync settings with store when mode changes
  useEffect(() => {
    const durationMap = {
      pomodoro: settings.pomodoroDuration * 60,
      'short-break': settings.shortBreakDuration * 60,
      'long-break': settings.longBreakDuration * 60,
      stopwatch: 0,
    };

    const newDuration = durationMap[mode];
    const modeChanged = previousConfig.current.mode !== mode;
    const settingsChanged = previousConfig.current.duration !== newDuration;

    // Apply preferences on mode/settings changes, but preserve manual adjustments.
    if (!isActive && (modeChanged || settingsChanged)) {
      const wasUnmodified = timeLeft === previousConfig.current.duration && totalDuration === previousConfig.current.duration;
      if (modeChanged || wasUnmodified) {
        setTotalDuration(newDuration);
      }
    }
    previousConfig.current = { mode, duration: newDuration };
  }, [mode, settings, isActive, timeLeft, totalDuration, setTotalDuration]);

  // The Tick Mechanism
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive) {
      if (mode === 'stopwatch') {
        // Count UP: track elapsed seconds from when we started
        const startTime = Date.now() - useTimerStore.getState().timeLeft * 1000;
        interval = setInterval(() => {
          const elapsed = Math.floor((Date.now() - startTime) / 1000);
          useTimerStore.getState().setTimeLeft(elapsed);
        }, 1000);
      } else {
        // Count DOWN: track remaining seconds to endTime
        const endTime = countdownDeadline ?? Date.now() + useTimerStore.getState().timeLeft * 1000;
        if (countdownDeadline === null) setCountdownDeadline(endTime);
        interval = setInterval(() => {
          const targetDeadline = useTimerStore.getState().countdownDeadline ?? endTime;
          const now = Date.now();
          const secondsRemaining = Math.ceil((targetDeadline - now) / 1000);
          const { setTimeLeft } = useTimerStore.getState();
          if (secondsRemaining <= 0) {
            setTimeLeft(0);
          } else {
            setTimeLeft(secondsRemaining);
          }
        }, 1000);
      }
    }

    return () => clearInterval(interval);
  }, [isActive, mode, countdownDeadline, setCountdownDeadline]);

  // specific effect for completion
  useEffect(() => {
    if (isActive && mode !== 'stopwatch' && timeLeft <= 0) {
      const handleComplete = () => {
        setIsActive(false);
        if (settings.soundEnabled && audioRef.current) {
          audioRef.current.play().catch(() => {});
        }

        const endTime = new Date();
        const startTime = new Date(
          endTime.getTime() -
            (mode === 'pomodoro'
              ? settings.pomodoroDuration
              : mode === 'short-break'
                ? settings.shortBreakDuration
                : settings.longBreakDuration) *
              60 *
              1000
        );

        // Save to history (stopwatch sessions are not saved as pomodoro history)
        if ((mode as string) !== 'stopwatch') {
          addSession({
            type: mode as 'pomodoro' | 'short-break' | 'long-break',
            duration:
              mode === 'pomodoro'
                ? settings.pomodoroDuration
                : mode === 'short-break'
                  ? settings.shortBreakDuration
                  : settings.longBreakDuration,
            startTime,
            endTime,
            tag: selectedTag,
            taskId: selectedTaskId === 'none' ? undefined : selectedTaskId,
            mood: undefined,
          });
        }

        // Determine what finished
        if (mode === 'pomodoro') {
          toast.success('Focus Session Complete!', {
            description: 'Take a break, you earned it.',
            duration: 5000,
          });

          // If auto-start break is on
          if (settings.autoStartBreak) {
            setMode('short-break');
            const breakDuration = settings.shortBreakDuration * 60;
            setTotalDuration(breakDuration);
            setTimeLeft(breakDuration);
            setCountdownDeadline(Date.now() + breakDuration * 1000);
            setIsActive(true);
          } else {
            // Automatically reset to focus duration (default 25m) so user can start again immediately
            const focusDuration = (settings.pomodoroDuration || 25) * 60;
            setMode('pomodoro');
            setTotalDuration(focusDuration);
            setTimeLeft(focusDuration);
            setCountdownDeadline?.(null);
          }
        } else {
          toast.info('Break is over!', {
            description: 'Time to get back to focus.',
          });
          const focusDuration = (settings.pomodoroDuration || 25) * 60;
          setMode('pomodoro');
          setTotalDuration(focusDuration);
          setTimeLeft(focusDuration);
          setCountdownDeadline?.(null);
          if (settings.autoStartPomodoro) {
            setCountdownDeadline?.(Date.now() + focusDuration * 1000);
            setIsActive(true);
          }
        }
      };
      handleComplete();
    }
  }, [
    timeLeft,
    isActive,
    setIsActive,
    settings,
    mode,
    addSession,
    selectedTag,
    selectedTaskId,
    setMode,
    setTotalDuration,
    setTimeLeft,
    setCountdownDeadline,
  ]);

  return <RetrospectiveModal />;
}
