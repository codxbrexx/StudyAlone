import React from 'react';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { CalendarView } from '../calendar/CalendarView';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans text-white select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Focus Calendar & Milestones</h2>
              <p className="text-[11px] text-white/50">Schedule deep work blocks & task deadlines</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Shared Calendar View */}
        <div className="p-6 overflow-y-auto">
          <CalendarView isCompact />
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-white/10 bg-white/5 flex items-center justify-between text-[11px] text-white/60">
          <span>Synced with DeepStudy Pomodoro Engine (+25 XP per session)</span>
          <button
            onClick={() => (window.location.href = '/calendar')}
            className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
          >
            Full Page View →
          </button>
        </div>
      </div>
    </div>
  );
};
