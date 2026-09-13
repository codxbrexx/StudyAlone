import { describe, it, expect } from 'vitest';
import {
  buildSessionRows,
  buildClockRows,
  rowsToCSV,
  escapeCsvCell,
} from '@/utils/csvExport';
import type { PomodoroSession, ClockEntry } from '@/store/useHistoryStore';

// ---- helpers ----

function makeSession(overrides: Partial<PomodoroSession> = {}): PomodoroSession {
  return {
    id: 'sess-1',
    type: 'pomodoro',
    duration: 1500, // 25 minutes in seconds
    startTime: new Date('2026-09-14T09:00:00'),
    endTime: new Date('2026-09-14T09:25:00'),
    tag: 'Study',
    note: '',
    ...overrides,
  };
}

function makeClockEntry(overrides: Partial<ClockEntry> = {}): ClockEntry {
  return {
    id: 'clock-1',
    clockIn: new Date('2026-09-14T08:00:00'),
    clockOut: new Date('2026-09-14T10:00:00'),
    date: '2026-09-14',
    breakTime: 0,
    ...overrides,
  };
}

// ---- escapeCsvCell ----

describe('escapeCsvCell', () => {
  it('returns plain strings unchanged', () => {
    expect(escapeCsvCell('hello')).toBe('hello');
  });

  it('wraps strings containing commas in quotes', () => {
    expect(escapeCsvCell('hello, world')).toBe('"hello, world"');
  });

  it('escapes internal double-quotes by doubling them', () => {
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
  });

  it('wraps strings with newlines in quotes', () => {
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('converts numbers to strings', () => {
    expect(escapeCsvCell(42)).toBe('42');
  });
});

// ---- buildSessionRows ----

describe('buildSessionRows', () => {
  it('returns empty array for no sessions', () => {
    expect(buildSessionRows([])).toHaveLength(0);
  });

  it('maps a focus session to correct columns', () => {
    const session = makeSession({ duration: 1500, tag: 'Math', note: 'hard topic' });
    const rows = buildSessionRows([session]);
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row['Type']).toBe('Focus');
    expect(row['Duration (Minutes)']).toBe(25);
    expect(row['Tag/Category']).toBe('Math');
    expect(row['Notes']).toBe('hard topic');
  });

  it('labels short-break sessions correctly', () => {
    const session = makeSession({ type: 'short-break', duration: 300, tag: undefined });
    const rows = buildSessionRows([session]);
    expect(rows[0]['Type']).toBe('Short Break');
    expect(rows[0]['Tag/Category']).toBe('');
  });

  it('labels long-break sessions correctly', () => {
    const session = makeSession({ type: 'long-break', duration: 900 });
    expect(buildSessionRows([session])[0]['Type']).toBe('Long Break');
  });
});

// ---- buildClockRows ----

describe('buildClockRows', () => {
  it('returns empty array for no entries', () => {
    expect(buildClockRows([])).toHaveLength(0);
  });

  it('computes duration in minutes from clockIn/clockOut', () => {
    const entry = makeClockEntry({
      clockIn: new Date('2026-09-14T08:00:00'),
      clockOut: new Date('2026-09-14T10:30:00'),
    });
    const rows = buildClockRows([entry]);
    expect(rows[0]['Duration (Minutes)']).toBe(150);
    expect(rows[0]['Type']).toBe('Clock In');
  });

  it('leaves duration empty when no clockOut', () => {
    const entry = makeClockEntry({ clockOut: undefined });
    expect(buildClockRows([entry])[0]['Duration (Minutes)']).toBe('');
  });
});

// ---- rowsToCSV ----

describe('rowsToCSV', () => {
  it('produces a header line for empty data', () => {
    const csv = rowsToCSV([]);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('Date');
    expect(lines[0]).toContain('Duration (Minutes)');
    expect(lines[0]).toContain('Notes');
  });

  it('produces header + data row for a single session', () => {
    const session = makeSession({ note: 'quick review' });
    const rows = buildSessionRows([session]);
    const csv = rowsToCSV(rows);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('quick review');
    expect(lines[1]).toContain('Focus');
  });

  it('wraps cell containing comma in quotes in the CSV output', () => {
    const session = makeSession({ note: 'topic A, topic B' });
    const csv = rowsToCSV(buildSessionRows([session]));
    expect(csv).toContain('"topic A, topic B"');
  });
});
