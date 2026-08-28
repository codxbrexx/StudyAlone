import { Clock } from 'lucide-react';
import type { ClockEntry } from '@/store/useHistoryStore';

interface WorkTimelineProps {
  entries: ClockEntry[];
}

export function WorkTimeline({ entries }: WorkTimelineProps) {
  const formatArrivalTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const calculateDuration = (start: Date, end?: Date) => {
    if (!end) return 'Active';
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4 font-sans text-slate-900 flex flex-col justify-between">
      <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Working Hours Timeline</h3>
        <span className="text-xs font-semibold text-slate-400">{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</span>
      </div>

      {entries.length === 0 ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
          <div className="p-3 bg-purple-50 rounded-2xl text-[#6E36E4] border border-purple-100">
            <Clock className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-700">No Clock Entries Logged</p>
          <p className="text-[11px] text-slate-400 font-medium max-w-xs">
            Clock in to start recording your study and work session timeline for this day.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-none">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-xs text-slate-600 font-mono font-medium flex items-center gap-2">
                <span>
                  {formatArrivalTime(new Date(entry.clockIn))} -{' '}
                  {entry.clockOut ? formatArrivalTime(new Date(entry.clockOut)) : 'Active'}
                </span>
              </div>
              {entry.clockOut ? (
                <span className="text-[11px] font-bold text-[#6E36E4] bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-md">
                  {calculateDuration(entry.clockIn, entry.clockOut)}
                </span>
              ) : (
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

