import React from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Timer, Info } from 'lucide-react';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'timer' | 'stopwatch';
  onModeChange: (mode: 'timer' | 'stopwatch') => void;
  isDeepFocus: boolean;
  onToggleDeepFocus: (enabled: boolean) => void;
}

export const TimerModal: React.FC<TimerModalProps> = ({
  isOpen,
  onClose,
  mode,
  onModeChange,
  isDeepFocus,
  onToggleDeepFocus,
}) => {
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-6 pt-1">
        {/* Header Tabs */}
        <SegmentedTabs
          tabs={[
            { id: 'timer', label: 'Focus Timer', icon: <Timer className="w-4 h-4" /> },
            { id: 'stopwatch', label: 'Stopwatch', icon: <Timer className="w-4 h-4" /> },
          ]}
          activeTab={mode}
          onChange={(id) => onModeChange(id as 'timer' | 'stopwatch')}
        />

        {/* Content depending on tab */}
        {mode === 'stopwatch' ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto text-white">
              <Timer className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white">Track your time without limits.</h3>
            <p className="text-xs text-white/60">Perfect for open-ended study sessions.</p>
          </div>
        ) : (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto text-white">
              <Timer className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white">Structured Pomodoro sessions.</h3>
            <p className="text-xs text-white/60">Timed focus periods with automatic breaks.</p>
          </div>
        )}

        <hr className="border-white/10" />

        {/* Deep Focus Toggle */}
        <div className="flex items-center justify-between pt-1">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Info className="w-3.5 h-3.5 text-white/60" />
              <span>Deep Focus</span>
            </div>
            <p className="text-[11px] text-white/50">
              Requires DeepStudy{' '}
              <a
                href="https://chrome.google.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.info('Redirecting to DeepStudy Chrome Extension on Web Store...');
                }}
                className="underline hover:text-white"
              >
                Chrome extension
              </a>
            </p>
          </div>

          <input
            type="checkbox"
            checked={isDeepFocus}
            onChange={(e) => onToggleDeepFocus(e.target.checked)}
            className="w-4 h-4 rounded border-white/20 bg-white/10 focus:ring-0 cursor-pointer accent-blue-500"
          />
        </div>
      </div>
    </ModalShell>
  );
};
