import type { PomodoroSession, ClockEntry } from '@/store/useHistoryStore';

interface CsvRow {
  Date: string;
  'Start Time': string;
  'End Time': string;
  'Duration (Minutes)': number | string;
  Type: string;
  'Tag/Category': string;
  'Task Title': string;
  Notes: string;
}

/** Escape a cell value for CSV: wrap in quotes if it contains commas, quotes, or newlines. */
function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-CA'); // YYYY-MM-DD
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function sessionTypeLabel(type: string): string {
  switch (type) {
    case 'pomodoro': return 'Focus';
    case 'short-break': return 'Short Break';
    case 'long-break': return 'Long Break';
    default: return type;
  }
}

/** Build rows from pomodoro sessions. */
function buildSessionRows(sessions: PomodoroSession[]): CsvRow[] {
  return sessions.map((s) => {
    const start = new Date(s.startTime);
    const end = s.endTime ? new Date(s.endTime) : start;
    const durationMins = s.duration ? Math.round(s.duration / 60) : 0;
    return {
      Date: formatDate(start),
      'Start Time': formatTime(start),
      'End Time': formatTime(end),
      'Duration (Minutes)': durationMins,
      Type: sessionTypeLabel(s.type),
      'Tag/Category': s.tag ?? '',
      'Task Title': '',
      Notes: s.note ?? '',
    };
  });
}

/** Build rows from clock-in log entries. */
function buildClockRows(entries: ClockEntry[]): CsvRow[] {
  return entries.map((e) => {
    const clockIn = new Date(e.clockIn);
    const clockOut = e.clockOut ? new Date(e.clockOut) : null;
    const durationMins = clockOut
      ? Math.round((clockOut.getTime() - clockIn.getTime()) / 60000)
      : '';
    return {
      Date: formatDate(clockIn),
      'Start Time': formatTime(clockIn),
      'End Time': clockOut ? formatTime(clockOut) : '',
      'Duration (Minutes)': durationMins,
      Type: 'Clock In',
      'Tag/Category': '',
      'Task Title': '',
      Notes: '',
    };
  });
}

/** Convert an array of row objects to a CSV string with a header row. */
function rowsToCSV(rows: CsvRow[]): string {
  const headers: (keyof CsvRow)[] = [
    'Date',
    'Start Time',
    'End Time',
    'Duration (Minutes)',
    'Type',
    'Tag/Category',
    'Task Title',
    'Notes',
  ];
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(row[h])).join(',')
  );
  return [headerLine, ...dataLines].join('\r\n');
}

/**
 * Generate a CSV combining session history and clock-in logs, then trigger
 * a browser download.
 */
export function exportSessionsCSV(
  sessions: PomodoroSession[],
  clockEntries: ClockEntry[]
): void {
  const sessionRows = buildSessionRows(sessions);
  const clockRows = buildClockRows(clockEntries);
  const allRows = [...sessionRows, ...clockRows].sort((a, b) => {
    const da = a['Date'] + ' ' + a['Start Time'];
    const db = b['Date'] + ' ' + b['Start Time'];
    return db.localeCompare(da); // newest first
  });

  const csv = rowsToCSV(allRows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
  const filename = `deepstudy-sessions-${ts}.csv`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

// Named exports for unit testing
export { buildSessionRows, buildClockRows, rowsToCSV, escapeCsvCell };
