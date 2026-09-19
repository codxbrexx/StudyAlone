import { render, act } from '@testing-library/react';
import { GlobalTimer } from '@/components/GlobalTimer';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useTimerStore } from '@/store/useTimerStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { toast } from 'sonner';

vi.mock('@/store/useTimerStore', () => {
  const store = vi.fn();
  (store as any).getState = vi.fn();
  return { useTimerStore: store };
});
vi.mock('@/store/useSettingsStore', () => ({ useSettingsStore: vi.fn() }));
vi.mock('@/store/useHistoryStore', () => ({ useHistoryStore: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), info: vi.fn() } }));

// Fix Audio constructor
vi.stubGlobal(
  'Audio',
  class {
    play = vi.fn().mockResolvedValue(undefined);
    src = '';
  }
);

describe('GlobalTimer', () => {
  const mockTick = vi.fn();
  const mockSetIsActive = vi.fn();
  const mockSetMode = vi.fn();
  const mockSetTotalDuration = vi.fn();
  const mockAddSession = vi.fn();
  const mockSetTimeLeft = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    // Mock hook return value
    (useTimerStore as any).mockReturnValue({
      isActive: false,
      tick: mockTick,
      timeLeft: 100,
      mode: 'pomodoro',
      setIsActive: mockSetIsActive,
      totalDuration: 1500,
      setTotalDuration: mockSetTotalDuration,
      setMode: mockSetMode,
      selectedTag: 'Work',
      selectedTaskId: '1',
      setTimeLeft: mockSetTimeLeft,
      setCountdownDeadline: vi.fn(),
    });

    const mockUnsubscribe = vi.fn();
    const mockSubscribeToExtension = vi.fn(() => mockUnsubscribe);
    const mockSyncFromExtension = vi.fn();

    // Mock getState return value for non-hook usage
    (useTimerStore.getState as any).mockReturnValue({
      setTimeLeft: mockSetTimeLeft,
      subscribeToExtension: mockSubscribeToExtension,
      syncFromExtension: mockSyncFromExtension,
    });

    (useSettingsStore as any).mockReturnValue({
      settings: {
        pomodoroDuration: 25,
        shortBreakDuration: 5,
        longBreakDuration: 15,
        autoStartBreak: false,
        autoStartPomodoro: false,
        soundEnabled: true,
      },
    });

    (useHistoryStore as any).mockReturnValue({
      addSession: mockAddSession,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('ticks when active', () => {
    (useTimerStore as any).mockReturnValue({
      ...useTimerStore(),
      isActive: true,
      timeLeft: 100,
    });

    render(<GlobalTimer />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(mockSetTimeLeft).toHaveBeenCalled();
  });

  it('completes timer and adds session', () => {
    (useTimerStore as any).mockReturnValue({
      ...useTimerStore(),
      isActive: true,
      timeLeft: 0, // Finished
    });

    render(<GlobalTimer />);

    // Effect should run immediately on mount/update if timeLeft is 0 and active
    expect(mockSetIsActive).toHaveBeenCalledWith(false);
    expect(mockAddSession).toHaveBeenCalled(); // Saves to history
    expect(toast.success).toHaveBeenCalledWith('Focus Session Complete!', expect.any(Object));
  });

  it('ticks count-up when active in stopwatch mode', () => {
    (useTimerStore as any).mockReturnValue({
      ...useTimerStore(),
      isActive: true,
      mode: 'stopwatch',
      timeLeft: 10,
    });
    (useTimerStore.getState as any).mockReturnValue({
      timeLeft: 10,
      setTimeLeft: mockSetTimeLeft,
    });

    render(<GlobalTimer />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(mockSetTimeLeft).toHaveBeenCalled();
    // Stopwatch should not trigger completion at any time
    expect(mockAddSession).not.toHaveBeenCalled();
  });

  it('preserves an idle manual duration instead of restoring the settings duration', () => {
    const firstState = {
      ...useTimerStore(),
      isActive: false,
      mode: 'pomodoro',
      timeLeft: 1500,
      totalDuration: 1500,
    };
    (useTimerStore as any).mockReturnValue(firstState);
    const { rerender } = render(<GlobalTimer />);

    vi.clearAllMocks();
    (useTimerStore as any).mockReturnValue({
      ...firstState,
      timeLeft: 1800,
      totalDuration: 1800,
    });
    rerender(<GlobalTimer />);

    expect(mockSetTotalDuration).not.toHaveBeenCalled();
  });

  it('receives chrome extension TIMER_STATE message and syncs to timer store', () => {
    const mockSync = vi.fn();
    (useTimerStore.getState as any).mockReturnValue({
      setTimeLeft: mockSetTimeLeft,
      subscribeToExtension: vi.fn(() => vi.fn()),
      syncFromExtension: mockSync,
    });

    render(<GlobalTimer />);

    const extState = {
      running: true,
      remaining: 900,
      totalSeconds: 1500,
      mode: 'focus',
    };

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            source: 'ds-ext',
            type: 'TIMER_STATE',
            state: extState,
          },
        })
      );
    });

    expect(mockSync).toHaveBeenCalledWith(extState);
  });
});
