import { beforeEach, describe, expect, it } from 'vitest';
import { useTimerStore } from '@/store/useTimerStore';

describe('useTimerStore manual countdown adjustments', () => {
  beforeEach(() => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 100,
      totalDuration: 100,
      isActive: true,
      countdownDeadline: 100_000,
    } as any);
  });

  it('extends a running countdown deadline by the requested amount', () => {
    useTimerStore.getState().addTime(60);

    expect(useTimerStore.getState().timeLeft).toBe(160);
    expect(useTimerStore.getState().totalDuration).toBe(160);
    expect(useTimerStore.getState().countdownDeadline).toBe(160_000);
  });

  it('never decreases a countdown below zero', () => {
    useTimerStore.getState().subtractTime(101);

    expect(useTimerStore.getState().timeLeft).toBe(0);
  });

  it('allows unbounded increases past 25 minutes when paused/idle', () => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 1500, // 25m
      totalDuration: 1500,
      isActive: false,
      countdownDeadline: null,
    } as any);

    // Increase by 10 minutes (+600s) twice
    useTimerStore.getState().addTime(600);
    useTimerStore.getState().addTime(600);

    expect(useTimerStore.getState().timeLeft).toBe(2700); // 45m
    expect(useTimerStore.getState().totalDuration).toBe(2700);
  });
});

describe('useTimerStore chrome extension deep sync', () => {
  beforeEach(() => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 1500,
      totalDuration: 1500,
      isActive: false,
      countdownDeadline: null,
      selectedTag: 'Study',
    } as any);
  });

  it('syncFromExtension sets all store fields correctly from extension state', () => {
    const extState = {
      running: true,
      remaining: 1200,
      totalSeconds: 1500,
      mode: 'short',
      tag: 'Research',
    };

    useTimerStore.getState().syncFromExtension(extState);

    const state = useTimerStore.getState();
    expect(state.isActive).toBe(true);
    expect(state.timeLeft).toBe(1200);
    expect(state.totalDuration).toBe(1500);
    expect(state.mode).toBe('short-break');
    expect(state.selectedTag).toBe('Research');
    expect(state.countdownDeadline).toBeGreaterThan(Date.now());
  });

  it('syncFromExtension no-ops when web-app timer deadline is earlier (anti-loop guard)', () => {
    const now = Date.now();
    const earlierDeadline = now + 500_000;

    useTimerStore.setState({
      isActive: true,
      timeLeft: 500,
      totalDuration: 1500,
      countdownDeadline: earlierDeadline,
      mode: 'pomodoro',
      selectedTag: 'Deep Work',
    } as any);

    // Incoming from extension has 700s remaining -> deadline is now + 700s (later)
    const extState = {
      running: true,
      remaining: 700,
      totalSeconds: 1500,
      mode: 'focus',
      tag: 'Other Tag',
    };

    useTimerStore.getState().syncFromExtension(extState);

    const state = useTimerStore.getState();
    expect(state.timeLeft).toBe(500);
    expect(state.countdownDeadline).toBe(earlierDeadline);
    expect(state.selectedTag).toBe('Deep Work');
  });

  it('syncFromExtension updates store when extension timer started first', () => {
    const now = Date.now();
    const laterDeadline = now + 900_000;

    useTimerStore.setState({
      isActive: true,
      timeLeft: 900,
      totalDuration: 1500,
      countdownDeadline: laterDeadline,
      mode: 'pomodoro',
      selectedTag: 'Deep Work',
    } as any);

    // Extension started first: only 400s remaining -> deadline is now + 400s (earlier)
    const extState = {
      running: true,
      remaining: 400,
      totalSeconds: 1500,
      mode: 'focus',
      tag: 'Study',
    };

    useTimerStore.getState().syncFromExtension(extState);

    const state = useTimerStore.getState();
    expect(state.timeLeft).toBe(400);
    expect(state.countdownDeadline).toBeLessThan(laterDeadline);
  });
});

describe('useTimerStore completion and auto-reset to 25 min', () => {
  it('resets to 25 minutes (1500s) when tick reaches 0', () => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 0,
      totalDuration: 1500,
      isActive: true,
      countdownDeadline: 0,
    } as any);

    useTimerStore.getState().tick();

    const state = useTimerStore.getState();
    expect(state.isActive).toBe(false);
    expect(state.timeLeft).toBe(1500);
    expect(state.totalDuration).toBe(1500);
    expect(state.countdownDeadline).toBeNull();
  });

  it('automatically resets to 25 minutes and starts running when toggleTimer is called at 0', () => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 0,
      totalDuration: 1500,
      isActive: false,
      countdownDeadline: null,
    } as any);

    useTimerStore.getState().toggleTimer();

    const state = useTimerStore.getState();
    expect(state.isActive).toBe(true);
    expect(state.timeLeft).toBe(1500);
    expect(state.totalDuration).toBe(1500);
    expect(state.countdownDeadline).toBeGreaterThan(Date.now());
  });

  it('automatically resets to 25 minutes and starts running when setIsActive(true) is called at 0', () => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 0,
      totalDuration: 1500,
      isActive: false,
      countdownDeadline: null,
    } as any);

    useTimerStore.getState().setIsActive(true);

    const state = useTimerStore.getState();
    expect(state.isActive).toBe(true);
    expect(state.timeLeft).toBe(1500);
    expect(state.totalDuration).toBe(1500);
    expect(state.countdownDeadline).toBeGreaterThan(Date.now());
  });

  it('resets to default 25 minutes when resetTimer is called', () => {
    useTimerStore.setState({
      mode: 'pomodoro',
      timeLeft: 0,
      totalDuration: 0,
      isActive: false,
      countdownDeadline: null,
    } as any);

    useTimerStore.getState().resetTimer();

    const state = useTimerStore.getState();
    expect(state.isActive).toBe(false);
    expect(state.timeLeft).toBe(1500);
    expect(state.totalDuration).toBe(1500);
    expect(state.countdownDeadline).toBeNull();
  });

  it('stays active at zero when the extension finishes first, so the session is saved', () => {
    useTimerStore.setState({ mode: 'pomodoro', timeLeft: 2, totalDuration: 100, isActive: true });

    useTimerStore
      .getState()
      .syncFromExtension({ running: false, remaining: 0, totalSeconds: 100, mode: 'focus' } as any);

    expect(useTimerStore.getState()).toMatchObject({ isActive: true, timeLeft: 0 });
  });
});
