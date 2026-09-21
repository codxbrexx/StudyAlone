import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Tag, Flag, PictureInPicture2, Sliders, Plus, Trash2 } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';
import { toast } from 'sonner';
import type { FocusScene } from '../../../styles/DeepStudyTokens';
import { PrimaryButton } from '../PrimaryButton';
import { IconButton } from '../IconButton';
import { useHaptics } from '../../../hooks/useHaptics';

interface TimerDisplayProps {
  isMinimalDisplayMode: boolean;
  mode: string;
  formattedTime: string;
  selectedTag: string;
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
  currentScene: FocusScene;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  isMinimalDisplayMode,
  mode,
  formattedTime,
  selectedTag,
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
  currentScene,
}) => {
  const [isTagOpen, setIsTagOpen] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null);
  const [realTime, setRealTime] = useState<Date>(new Date());

  const { impactMedium } = useHaptics();

  const handleToggleTimer = () => {
    impactMedium();
    toggleTimer();
  };

  useEffect(() => {
    if (!pipWindow) return;
    const interval = setInterval(() => {
      setRealTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, [pipWindow]);

  const togglePip = async () => {
    if (pipWindow) {
      pipWindow.close();
      return;
    }

    if (!('documentPictureInPicture' in window)) {
      toast.error('Picture-in-Picture is not supported in this browser.');
      return;
    }

    try {
      const pip = await (window as any).documentPictureInPicture.requestWindow({
        width: 320,
        height: 240,
      });

      // Copy styles for Tailwind
      const styleSheets = Array.from(document.styleSheets);
      styleSheets.forEach((styleSheet) => {
        try {
          if (styleSheet.href) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = styleSheet.href;
            pip.document.head.appendChild(link);
          } else if (styleSheet.cssRules) {
            const style = document.createElement('style');
            Array.from(styleSheet.cssRules).forEach((rule) => {
              style.appendChild(document.createTextNode(rule.cssText));
            });
            pip.document.head.appendChild(style);
          }
        } catch (e) {
          // Ignore CORS errors
        }
      });

      pip.document.body.className = "bg-slate-900 flex items-center justify-center font-sans text-white h-screen w-screen overflow-hidden select-none m-0";

      const container = pip.document.createElement('div');
      container.style.width = '100%';
      container.style.height = '100%';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.alignItems = 'center';
      container.style.justifyContent = 'center';
      pip.document.body.appendChild(container);
      
      setPipContainer(container);
      setPipWindow(pip);

      pip.addEventListener('pagehide', () => {
        setPipWindow(null);
        setPipContainer(null);
      });
    } catch (error) {
      console.error(error);
      toast.error('Failed to enter Picture-in-Picture mode.');
    }
  };

  const { userTags, addUserTag, removeUserTag } = useTimerStore();
  const [newDropdownTag, setNewDropdownTag] = useState('');
  const [isCreatingTagInDropdown, setIsCreatingTagInDropdown] = useState(false);

  const handleCreateNewTagSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newDropdownTag || !newDropdownTag.trim()) return;
    const created = await addUserTag(newDropdownTag.trim());
    if (created) {
      toast.success(`Tag "${created.name}" created!`);
      setNewDropdownTag('');
      setIsCreatingTagInDropdown(false);
      setIsTagOpen(false);
    } else {
      toast.error('Failed to create tag');
    }
  };

  const timerContent = (
    <div className="relative z-10 flex flex-col items-center justify-center flex-1 transition-all duration-500 ease-in-out">
      {/* Activity Tag Pill */}
      {!isMinimalDisplayMode && mode !== 'stopwatch' && (
        <div className="relative mb-4 z-50">
          <button
            onClick={() => {
              setIsTagOpen(!isTagOpen);
              setIsCreatingTagInDropdown(false);
            }}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-white transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            <Tag className="w-3.5 h-3.5 opacity-70" />
            <span>{selectedTag || '+ Add Tag'}</span>
          </button>

          {/* Tag Dropdown Menu */}
          {isTagOpen && (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-52 bg-[#0c0c0e] border border-white/10 rounded-xl py-2 shadow-2xl z-40 text-xs">
              {userTags.length === 0 && !isCreatingTagInDropdown ? (
                <div className="px-4 py-2 text-white/50 text-center italic text-[11px]">
                  No custom tags yet
                </div>
              ) : (
                userTags.map((tag) => (
                  <div
                    key={tag._id}
                    onClick={() => {
                      setSelectedTag(tag.name);
                      setIsTagOpen(false);
                    }}
                    className="flex items-center justify-between px-3 py-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
                  >
                    <span className="truncate font-medium">{tag.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeUserTag(tag._id);
                        toast.info(`Tag "${tag.name}" removed`);
                      }}
                      className="text-white/30 hover:text-red-400 p-1 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete tag"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}

              <div className="border-t border-white/10 pt-1.5 mt-1 px-2">
                {isCreatingTagInDropdown ? (
                  <form onSubmit={handleCreateNewTagSubmit} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Tag name..."
                      value={newDropdownTag}
                      onChange={(e) => setNewDropdownTag(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white/50"
                    />
                    <button
                      type="submit"
                      className="bg-white/20 hover:bg-white/30 text-white font-bold px-2 py-1 rounded text-[11px]"
                    >
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setIsCreatingTagInDropdown(true)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Tag</span>
                  </button>
                )}
              </div>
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
        className={`font-sans font-extrabold tracking-tight text-white drop-shadow-2xl leading-none select-none text-[64px] xs:text-[84px] sm:text-[130px] md:text-[170px] cursor-pointer hover:scale-[1.02] transition-transform`}
        title={isMinimalDisplayMode ? 'Click to Start/Pause' : 'Click to Configure Timer Settings'}
      >
        {formattedTime}
      </div>

      {/* Minute Adjustment Pills (-5, -1, +1, +5, +10) */}
      {!isMinimalDisplayMode && mode !== 'stopwatch' && (
        <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-semibold text-white/80">
          <button
            onClick={() => subtractTime(300)}
            aria-label="Subtract 5 minutes"
            className="relative bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md backdrop-blur-md transition-colors cursor-pointer before:absolute before:-inset-2 before:content-['']"
          >
            -5
          </button>
          <button
            onClick={() => subtractTime(60)}
            aria-label="Subtract 1 minute"
            className="relative bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md backdrop-blur-md transition-colors cursor-pointer before:absolute before:-inset-2 before:content-['']"
          >
            -1
          </button>
          <div className="w-px h-3 bg-white/20 mx-0.5 sm:mx-1" />
          <button
            onClick={() => addTime(60)}
            aria-label="Add 1 minute"
            className="relative bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md backdrop-blur-md transition-colors cursor-pointer before:absolute before:-inset-2 before:content-['']"
          >
            +1
          </button>
          <button
            onClick={() => addTime(300)}
            aria-label="Add 5 minutes"
            className="relative bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md backdrop-blur-md transition-colors cursor-pointer before:absolute before:-inset-2 before:content-['']"
          >
            +5
          </button>
          <button
            onClick={() => addTime(600)}
            aria-label="Add 10 minutes"
            className="relative bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md backdrop-blur-md transition-colors cursor-pointer before:absolute before:-inset-2 before:content-['']"
          >
            +10
          </button>
        </div>
      )}

      {/* Current Task Prompt */}
      {!isMinimalDisplayMode && (
        <div
          onClick={() => setIsTaskModalOpen(true)}
          className="flex items-center gap-2 text-xs sm:text-md font-semibold text-white/90 hover:text-white hover:bg-white/15 px-3 sm:px-4 py-1 sm:py-1.5 rounded-md transition-colors cursor-pointer mt-2 sm:mt-4"
        >
          <Flag className="w-3.5 h-3.5 text-white/70" />
          <span>{activeTaskTitle}</span>
        </div>
      )}

      {/* Controls Row */}
      {!isMinimalDisplayMode && (
        <div className="flex items-center gap-2 sm:gap-4 pt-2 sm:pt-4">
          {/* Left: Focus & Timer Settings Card */}
          <IconButton
            icon={<Sliders className="w-4 h-4 sm:w-5 sm:h-5" />}
            size="lg"
            label="Focus & Timer Settings"
            className="w-10 h-10 sm:w-12 sm:h-12"
            onClick={() => setIsTimerModalOpen(true)}
          />

          {/* Center: Large White Start/Pause Button */}
          <PrimaryButton size="lg" onClick={handleToggleTimer} className="min-w-[120px] sm:min-w-[160px]">
            {isActive ? 'Pause' : 'Start'}
          </PrimaryButton>

          {/* Right: Pop-out external window / PiP action */}
          <IconButton
            icon={<PictureInPicture2 className="w-4 h-4 sm:w-5 sm:h-5" />}
            size="lg"
            label={pipWindow ? "Close Mini Player" : "Mini Player (PiP)"}
            isActive={!!pipWindow}
            className="w-10 h-10 sm:w-12 sm:h-12"
            activeClassName="bg-white text-slate-900 font-bold shadow-lg"
            onClick={togglePip}
          />
        </div>
      )}
    </div>
  );

  const pipContent = (
    <div className="flex flex-col items-center justify-center h-full w-full relative overflow-hidden">
      {/* Blurred Scene Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center scale-110"
        style={{
          backgroundImage: `url(${currentScene.thumbnail || currentScene.src})`,
          filter: 'blur(16px) brightness(60%)'
        }}
      />
      {/* Dim overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Real time top right */}
      <div className="absolute top-4 right-5 text-white/90 font-bold text-sm tracking-wide z-10">
        {realTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
      </div>
      
      {/* Huge Timer */}
      <div className="font-sans font-extrabold tracking-tight text-white drop-shadow-2xl leading-none text-7xl sm:text-[90px] mb-8 z-10">
        {formattedTime}
      </div>
      
      {/* Start / Pause Button */}
      <button 
        onClick={handleToggleTimer} 
        className="z-10 px-10 py-2.5 rounded-full text-slate-900 bg-white hover:bg-gray-100 font-bold shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {isActive ? 'Pause' : 'Start'}
      </button>
    </div>
  );

  return pipContainer ? (
    <>
      <div className="flex flex-col items-center justify-center space-y-4 opacity-50 animate-pulse">
        <PictureInPicture2 className="w-12 h-12 text-white/40" />
        <p className="text-white/60 font-semibold tracking-wide">Playing in Mini Player</p>
        <PrimaryButton onClick={togglePip} className="bg-white/10 hover:bg-white/20 border-white/20">
          Restore Timer
        </PrimaryButton>
      </div>
      {createPortal(pipContent, pipContainer)}
    </>
  ) : (
    timerContent
  );
};
