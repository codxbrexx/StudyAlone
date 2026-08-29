import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { Timer, Info, ChevronDown, ChevronUp, Trash2, Plus, ArrowUpCircle, Check } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';
import { timerPresetService } from '@/services/timerPresetService';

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
  isClockedIn?: boolean;
  setIsClockedIn?: (val: boolean) => void;
}

const Checkbox: React.FC<{ checked: boolean; onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`w-4 h-4 rounded transition-all flex items-center justify-center cursor-pointer ${
      checked ? 'bg-white border border-white' : 'bg-transparent border border-white/40 hover:border-white'
    }`}
  >
    {checked && <Check className="w-3 h-3 text-black stroke-[3]" />}
  </button>
);

export const TimerModal: React.FC<TimerModalProps> = ({
  isOpen,
  onClose,
  mode,
  onModeChange,
  isDeepFocus,
  onToggleDeepFocus,
}) => {
  const { mode: storeMode, setMode, setTotalDuration } = useTimerStore();

  const [presets, setPresets] = useState<PresetItem[]>(DEFAULT_PRESETS);
  const [selectedPreset, setSelectedPreset] = useState<PresetItem>(DEFAULT_PRESETS[1] || DEFAULT_PRESETS[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isStopwatchMode = storeMode === 'stopwatch' || mode === 'stopwatch';

  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const customPresets = await timerPresetService.getPresets();
        const formattedPresets = customPresets.map((p: any) => ({
          id: p._id,
          name: p.name,
          pomodoro: p.pomodoro,
          shortBreak: p.shortBreak,
          longBreak: p.longBreak,
          removable: true,
        }));
        setPresets([...DEFAULT_PRESETS, ...formattedPresets]);
      } catch (error) {
        console.error('Failed to fetch presets', error);
      }
    };
    if (isOpen) fetchPresets();
  }, [isOpen]);

  const handleSelectPreset = (preset: PresetItem) => {
    setSelectedPreset(preset);
    setIsDropdownOpen(false);
    setTotalDuration(preset.pomodoro * 60);
    toast.success(`Preset "${preset.name}" selected (${preset.pomodoro}m)`);
  };

  const handleDeletePreset = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await timerPresetService.deletePreset(id);
      setPresets(presets.filter((p) => p.id !== id));
      toast.info('Preset removed');
    } catch (error) {
      toast.error('Failed to remove preset');
    }
  };

  const handleAddCustom = async () => {
    const name = prompt('Enter preset name (e.g. Sprint):');
    if (!name) return;
    const mins = parseInt(prompt('Enter pomodoro minutes:', '30') || '30', 10);

    try {
      const savedPreset = await timerPresetService.createPreset({
        name,
        pomodoro: mins,
        shortBreak: 5,
        longBreak: 15,
      });

      const newPreset: PresetItem = {
        id: savedPreset._id,
        name: savedPreset.name,
        pomodoro: savedPreset.pomodoro,
        shortBreak: savedPreset.shortBreak,
        longBreak: savedPreset.longBreak,
        removable: true,
      };

      setPresets([...presets, newPreset]);
      handleSelectPreset(newPreset);
    } catch (error) {
      toast.error('Failed to save preset');
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-[420px]" title="">
      <div className="space-y-6 pt-1 font-sans text-white select-none">
        {/* Top Header Tabs: Focus Timer vs Stopwatch matching screenshot */}
        <div className="bg-[#181a1d] p-1 rounded-xl flex items-center justify-between border border-white/10">
          <button
            onClick={() => {
              onModeChange('timer');
              setMode('pomodoro');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              !isStopwatchMode
                ? 'bg-[#2f3238] text-white font-bold shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Focus Timer</span>
          </button>
          <button
            onClick={() => {
              onModeChange('stopwatch');
              setMode('stopwatch');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isStopwatchMode
                ? 'bg-[#2f3238] text-white font-bold shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Stopwatch</span>
          </button>
        </div>

        {/* Preset Selector Dropdown Row matching screenshot */}
        <div className="flex items-center justify-between relative pt-1">
          <span className="text-sm font-semibold text-white">Preset:</span>

          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 bg-[#1a1c20] hover:bg-[#22252b] border border-white/20 px-3.5 py-2 rounded-xl text-xs font-medium text-white transition-all cursor-pointer min-w-[250px] justify-between shadow-md"
            >
              <span className="truncate">
                {selectedPreset.name}{' '}
                <span className="text-white/40 text-[11px] font-mono ml-1">
                  {selectedPreset.pomodoro}m · {selectedPreset.shortBreak}m · {selectedPreset.longBreak}m
                </span>
              </span>
              {isDropdownOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-white/70" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-white/70" />
              )}
            </button>

            {/* Dropdown Menu matching User Reference Screenshot */}
            {isDropdownOpen && (
              <div className="absolute top-11 right-0 w-[270px] bg-[#121417] border border-white/20 rounded-2xl py-2 shadow-2xl z-50 text-xs space-y-1 overflow-hidden">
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

        {/* Count Up Timer Row (Stopwatch toggle) matching screenshot */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
            <ArrowUpCircle className="w-4 h-4 text-white/70" />
            <span>Count up timer</span>
          </div>
          <Checkbox
            checked={isStopwatchMode}
            onChange={(checked) => {
              if (checked) {
                onModeChange('stopwatch');
                setMode('stopwatch');
              } else {
                onModeChange('timer');
                setMode('pomodoro');
              }
            }}
          />
        </div>

        {/* Deep Focus Row matching screenshot */}
        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
              <Info className="w-4 h-4 text-white/70" />
              <span>Deep Focus</span>
            </div>
            <Checkbox
              checked={isDeepFocus}
              onChange={(checked) => onToggleDeepFocus(checked)}
            />
          </div>
          <p className="text-[11px] text-white/40 pl-6">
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
              studyfoc.us Chrome extension
            </a>
          </p>
        </div>
      </div>
    </ModalShell>
  );
};
