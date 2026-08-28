import React, { useState } from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Timer, Info, ChevronDown, ChevronUp, Trash2, Plus, ArrowUpCircle } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';

interface PresetItem {
  id: string;
  name: string;
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  removable?: boolean;
}

const DEFAULT_PRESETS: PresetItem[] = [
  { id: 'classic', name: 'Classic Pomodoro', pomodoro: 25, shortBreak: 5, longBreak: 15 },
  { id: 'extended', name: 'Extended Focus', pomodoro: 50, shortBreak: 10, longBreak: 30, removable: true },
  { id: 'quick', name: 'Quick Sessions', pomodoro: 15, shortBreak: 3, longBreak: 10, removable: true },
  { id: 'deep', name: 'Deep Work', pomodoro: 90, shortBreak: 15, longBreak: 45, removable: true },
];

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
  const { setMode, setTotalDuration } = useTimerStore();

  const [presets, setPresets] = useState<PresetItem[]>(DEFAULT_PRESETS);
  const [selectedPreset, setSelectedPreset] = useState<PresetItem>(DEFAULT_PRESETS[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCountUp, setIsCountUp] = useState(false);

  const handleSelectPreset = (preset: PresetItem) => {
    setSelectedPreset(preset);
    setIsDropdownOpen(false);
    setTotalDuration(preset.pomodoro * 60);
    toast.success(`Preset "${preset.name}" selected (${preset.pomodoro}m)`);
  };

  const handleDeletePreset = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setPresets(presets.filter((p) => p.id !== id));
    toast.info('Preset removed');
  };

  const handleAddCustom = () => {
    const name = prompt('Enter preset name (e.g. Sprint):');
    if (!name) return;
    const mins = parseInt(prompt('Enter pomodoro minutes:', '30') || '30', 10);
    const newPreset: PresetItem = {
      id: Date.now().toString(),
      name,
      pomodoro: mins,
      shortBreak: 5,
      longBreak: 15,
      removable: true,
    };
    setPresets([...presets, newPreset]);
    handleSelectPreset(newPreset);
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-md" title="">
      <div className="space-y-6 pt-1 font-sans text-white select-none">
        {/* Top Header Tabs: Focus Timer vs Stopwatch */}
        <div className="bg-white/5 p-1 rounded-2xl border border-white/10 flex items-center justify-between">
          <button
            onClick={() => {
              onModeChange('timer');
              setMode('pomodoro');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mode === 'timer'
                ? 'bg-white/20 text-white font-bold shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Focus Timer</span>
          </button>
          <button
            onClick={() => {
              onModeChange('stopwatch');
              setMode('stopwatch');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mode === 'stopwatch'
                ? 'bg-white/20 text-white font-bold shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Stopwatch</span>
          </button>
        </div>

        {/* Preset Selector Dropdown Row */}
        <div className="flex items-center justify-between relative pt-1">
          <span className="text-sm font-semibold text-white/90">Preset:</span>

          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 bg-[#121417] hover:bg-[#1a1d21] border border-white/20 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer min-w-[240px] justify-between shadow-lg"
            >
              <span>
                {selectedPreset.name}{' '}
                <span className="text-white/50 text-[11px] font-mono ml-1">
                  {selectedPreset.pomodoro}m · {selectedPreset.shortBreak}m · {selectedPreset.longBreak}m
                </span>
              </span>
              {isDropdownOpen ? (
                <ChevronUp className="w-4 h-4 text-white/70" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white/70" />
              )}
            </button>

            {/* Dropdown Menu matching User Reference Screenshot */}
            {isDropdownOpen && (
              <div className="absolute top-11 right-0 w-[280px] bg-[#0d0e11] border border-white/20 rounded-2xl py-2 shadow-2xl z-50 text-xs space-y-1 overflow-hidden">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-white/10 transition-colors cursor-pointer text-white/90 hover:text-white"
                  >
                    <div className="truncate">
                      <span className="font-bold">{preset.name}</span>
                      <span className="text-white/40 text-[10px] font-mono ml-2">
                        {preset.pomodoro}m · {preset.shortBreak}m · {preset.longBreak}m
                      </span>
                    </div>

                    {preset.removable && (
                      <button
                        onClick={(e) => handleDeletePreset(e, preset.id)}
                        className="text-white/30 hover:text-red-400 p-1 transition-colors"
                        title="Remove preset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                <div className="border-t border-white/10 pt-1">
                  <button
                    onClick={handleAddCustom}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-white/80 hover:text-white hover:bg-white/10 transition-colors font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Custom Preset</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Count Up Timer Toggle */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
            <ArrowUpCircle className="w-4 h-4 text-white/70" />
            <span>Count up timer</span>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isCountUp || mode === 'stopwatch'}
              onChange={(e) => {
                setIsCountUp(e.target.checked);
                if (e.target.checked) {
                  onModeChange('stopwatch');
                  setMode('stopwatch');
                } else {
                  onModeChange('timer');
                  setMode('pomodoro');
                }
              }}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
          </label>
        </div>

        {/* Deep Focus Toggle */}
        <div className="flex items-center justify-between pt-1">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
              <Info className="w-4 h-4 text-white/70" />
              <span>Deep Focus</span>
            </div>
            <p className="text-[11px] text-white/40">
              Requires{' '}
              <a
                href="https://chrome.google.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.info('Redirecting to Chrome Web Store...');
                }}
                className="underline hover:text-white"
              >
                studyfoc.us extension
              </a>
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isDeepFocus}
              onChange={(e) => onToggleDeepFocus(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
          </label>
        </div>
      </div>
    </ModalShell>
  );
};
