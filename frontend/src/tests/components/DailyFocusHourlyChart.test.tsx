import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { DailyFocusHourlyChart } from '@/components/analytics/DailyFocusHourlyChart';
import type { PomodoroSession } from '@/store/useHistoryStore';

// ---- helpers ----

function makeSession(
  startHour: number,
  durationSecs: number,
  date: Date = new Date('2026-09-14'),
  type: PomodoroSession['type'] = 'pomodoro'
): PomodoroSession {
  const start = new Date(date);
  start.setHours(startHour, 0, 0, 0);
  const end = new Date(start.getTime() + durationSecs * 1000);
  return {
    id: `sess-${startHour}`,
    type,
    duration: durationSecs,
    startTime: start,
    endTime: end,
    tag: 'Study',
    note: '',
  };
}

const TODAY = new Date('2026-09-14T00:00:00');

describe('DailyFocusHourlyChart', () => {
  it('renders all six expected X-axis time labels', () => {
    render(<DailyFocusHourlyChart sessions={[]} initialDate={TODAY} />);
    expect(screen.getByText('12AM')).toBeInTheDocument();
    expect(screen.getByText('4AM')).toBeInTheDocument();
    expect(screen.getByText('8AM')).toBeInTheDocument();
    expect(screen.getByText('12PM')).toBeInTheDocument();
    expect(screen.getByText('4PM')).toBeInTheDocument();
    expect(screen.getByText('8PM')).toBeInTheDocument();
  });

  it('displays "0h 0m" total when there are no sessions', () => {
    render(<DailyFocusHourlyChart sessions={[]} initialDate={TODAY} />);
    expect(screen.getByText('0h 0m')).toBeInTheDocument();
  });

  it('shows correct total time for a 25-minute session', () => {
    const sessions = [makeSession(14, 1500, TODAY)]; // 14:00, 1500s = 25min
    render(<DailyFocusHourlyChart sessions={sessions} initialDate={TODAY} />);
    expect(screen.getByText('0h 25m')).toBeInTheDocument();
  });

  it('shows "Today" button after navigating to a previous day', () => {
    render(<DailyFocusHourlyChart sessions={[]} initialDate={TODAY} />);
    // Today button should not be visible when already showing today
    expect(screen.queryByText('Today')).toBeNull();

    // Navigate to previous day
    fireEvent.click(screen.getByTitle('Previous Day'));
    expect(screen.getByText('Today')).toBeInTheDocument();
  });

  it('navigates back to today when Today button is clicked', () => {
    render(<DailyFocusHourlyChart sessions={[]} initialDate={TODAY} />);
    fireEvent.click(screen.getByTitle('Previous Day'));
    fireEvent.click(screen.getByText('Today'));
    expect(screen.queryByText('Today')).toBeNull();
  });

  it('does not count non-pomodoro sessions in the total', () => {
    const breakSession = makeSession(10, 300, TODAY, 'short-break');
    render(<DailyFocusHourlyChart sessions={[breakSession]} initialDate={TODAY} />);
    expect(screen.getByText('0h 0m')).toBeInTheDocument();
  });

  it('does not count sessions from a different day', () => {
    const yesterday = new Date('2026-09-13');
    const session = makeSession(9, 1500, yesterday); // on a different day
    render(<DailyFocusHourlyChart sessions={[session]} initialDate={TODAY} />);
    expect(screen.getByText('0h 0m')).toBeInTheDocument();
  });
});
