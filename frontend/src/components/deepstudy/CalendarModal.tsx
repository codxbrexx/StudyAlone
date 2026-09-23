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
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 py-8 sm:py-12 overflow-y-auto font-sans text-white select-none animate-in fade-in duration-200">
      <div onClick={onClose} className="fixed inset-0 bg-transparent" />
      <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-4xl my-auto bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] z-10">
        {/* Header */}
        <div className="relative flex items-center justify-between px-6 py-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white">Focus Calendar</h2>
              <p className="text-xs text-white/50 font-medium">Schedule deep work blocks & task deadlines</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body without visible scrollbar */}
        <div className="p-6 overflow-y-auto max-h-[calc(92vh-110px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <CalendarView isCompact />
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-xs text-white/50 font-medium">
          <span>Synced with StudyAlone Pomodoro Engine</span>
          <button
            onClick={() => (window.location.href = '/calendar')}
            className="text-white hover:text-white/80 font-bold underline transition-colors cursor-pointer"
          >
            Full Page View →
          </button>
        </div>
      </div>
    </div>
  );
};
