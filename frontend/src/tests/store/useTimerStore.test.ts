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
