import React, { useState } from 'react';
import { Tag, Flag, Timer as TimerIcon, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { PrimaryButton } from '../PrimaryButton';
import { IconButton } from '../IconButton';

interface TimerDisplayProps {
  isMinimalDisplayMode: boolean;
  mode: string;
  formattedTime: string;
  selectedTag: string;
  tagsList: string[];
  activeTaskTitle: string;
  isActive: boolean;
  setSelectedTag: (tag: string) => void;
  setMode: (mode: any) => void;
  setTimeLeft: (time: number) => void;
  setTotalDuration: (time: number) => void;
  setIsActive: (active: boolean) => void;
  toggleTimer: () => void;
  subtractTime: (time: number) => void;
  addTime: (time: number) => void;
  setIsTaskModalOpen: (open: boolean) => void;
  setIsTimerModalOpen: (open: boolean) => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  isMinimalDisplayMode,
  mode,
  formattedTime,
  selectedTag,
  tagsList,
  activeTaskTitle,
  isActive,
  setSelectedTag,
  setMode,
  setTimeLeft,
  setTotalDuration,
  setIsActive,
  toggleTimer,
  subtractTime,
  addTime,
  setIsTaskModalOpen,
  setIsTimerModalOpen,
}) => {
  const [isTagOpen, setIsTagOpen] = useState(false);

  return (
    <div className="relative z-10 flex flex-col items-center justify-center flex-1 transition-all duration-500 ease-in-out">
      {/* Activity Tag Pill */}
      {!isMinimalDisplayMode && mode !== 'stopwatch' && (
        <div className="relative mb-4 z-50">
          <button
            onClick={() => setIsTagOpen(!isTagOpen)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-white transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            <Tag className="w-3.5 h-3.5 opacity-70" />
            <span>{selectedTag}</span>
          </button>

          {/* Tag Dropdown Menu */}
          {isTagOpen && (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-44 bg-[#0c0c0e] border border-white/10 rounded-xl py-2 shadow-2xl z-40 text-xs">
              {tagsList.map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setSelectedTag(tag);
                    setIsTagOpen(false);
                  }}
                  className="w-full text-left px-4 py-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3 Interactive Mode Preset Dots */}
      {!isMinimalDisplayMode && mode !== 'stopwatch' && (
        <div className="flex items-center gap-3 pt-1 relative z-30">
          <button
            onClick={() => {
              setMode('pomodoro');
              setTimeLeft(25 * 60);
              setTotalDuration(25 * 60);
              setIsActive(false);
              toast.info('25m Focus');
            }}
            className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
              mode === 'pomodoro' ? 'bg-white ring-2 ring-white/60 scale-110' : 'bg-white/35 hover:bg-white/70'
            }`}
            title="1st Dot: Set to 25 min Focus"
          />
          <button
            onClick={() => {
              setMode('short-break');
              setTimeLeft(5 * 60);
              setTotalDuration(5 * 60);
              setIsActive(false);
              toast.info('5m Break');
            }}
            className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
              mode === 'short-break' ? 'bg-white ring-2 ring-white/60 scale-110' : 'bg-white/35 hover:bg-white/70'
            }`}
            title="2nd Dot: Set to 5 min Short Break"
          />
          <button
            onClick={() => {
              setMode('long-break');
              setTimeLeft(15 * 60);
              setTotalDuration(15 * 60);
              setIsActive(false);
              toast.info('15m Break');
            }}
            className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
              mode === 'long-break' ? 'bg-white ring-2 ring-white/60 scale-110' : 'bg-white/35 hover:bg-white/70'
            }`}
            title="3rd Dot: Set to 15 min Long Break"
          />
        </div>
      )}

      {/* Centered Timer Numerals */}
      <div
        onClick={() => {
          if (isMinimalDisplayMode) {
            toggleTimer();
          } else {
            setIsTimerModalOpen(true);
          }
        }}
        className={`font-sans font-extrabold tracking-tight text-white drop-shadow-2xl leading-none select-none text-[140px] sm:text-[180px] cursor-pointer hover:scale-[1.02] transition-transform`}
        title={isMinimalDisplayMode ? 'Click to Start/Pause' : 'Click to Configure Timer Settings'}
      >
        {formattedTime}
      </div>

      {/* Minute Adjustment Pills (-5, -1, +1, +5, +10) */}
      {!isMinimalDisplayMode && mode !== 'stopwatch' && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
          <button
            onClick={() => subtractTime(300)}
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
          >
            -5
          </button>
          <button
            onClick={() => subtractTime(60)}
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
          >
            -1
          </button>
          <div className="w-px h-3 bg-white/20 mx-1" />
          <button
            onClick={() => addTime(60)}
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
          >
            +1
          </button>
          <button
            onClick={() => addTime(300)}
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
          >
            +5
          </button>
          <button
            onClick={() => addTime(600)}
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
          >
            +10
          </button>
        </div>
      )}

      {/* Current Task Prompt */}
      {!isMinimalDisplayMode && (
        <div
          onClick={() => setIsTaskModalOpen(true)}
          className="flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white bg-white/5 hover:bg-white/15 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md transition-colors cursor-pointer mt-4"
        >
          <Flag className="w-3.5 h-3.5 text-white/70" />
          <span>{activeTaskTitle}</span>
        </div>
      )}

      {/* Controls Row */}
      {!isMinimalDisplayMode && (
        <div className="flex items-center gap-4 pt-4">
          {/* Left: Stopwatch / Timer Mode Toggle */}
          <IconButton
            icon={<TimerIcon className="w-5 h-5 text-white/80" />}
            size="lg"
            label={mode === 'stopwatch' ? 'Stopwatch Active' : 'Switch to Stopwatch'}
            isActive={mode === 'stopwatch'}
            activeClassName="bg-white text-slate-900 font-bold shadow-lg"
            onClick={() => {
              if (mode === 'stopwatch') {
                setMode('pomodoro');
                toast.info('Switched to Pomodoro mode (25m)');
              } else {
                setMode('stopwatch');
                toast.success('Switched to Stopwatch mode (00:00)');
              }
            }}
          />

          {/* Center: Large White Start/Pause Button */}
          <PrimaryButton size="lg" onClick={toggleTimer} className="min-w-[160px]">
            {isActive ? 'Pause' : 'Start'}
          </PrimaryButton>

          {/* Right: Pop-out external window / fullscreen action */}
          <IconButton
            icon={<ExternalLink className="w-5 h-5 text-white/80" />}
            size="lg"
            label="External Window"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
              } else {
                document.exitFullscreen();
              }
            }}
          />
        </div>
      )}
    </div>
  );
};
