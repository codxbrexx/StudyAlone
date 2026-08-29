import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useTimerStore } from '../../store/useTimerStore';
import { useRoomStore } from '../../store/useRoomStore';
import { useTaskStore } from '../../store/useTaskStore';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '../../styles/DeepStudyTokens';
import { PrimaryButton } from './PrimaryButton';
import { IconButton } from './IconButton';
import { TimerModal } from './TimerModal';
import { MediaPanel } from './MediaPanel';
import { ScenePickerModal } from './ScenePickerModal';
import { FriendsModal } from './FriendsModal';
import { ActivitiesSummaryModal } from './ActivitiesSummaryModal';
import { LeaderboardModal } from './LeaderboardModal';
import { ProfilePanel } from './ProfilePanel';
import { AccountMenu } from './AccountMenu';
import { ChatPanel } from './ChatPanel';
import { CalendarModal } from './CalendarModal';
import { TaskModal } from './TaskModal';
import { FocusRoomsModal } from './FocusRoomsModal';
import { RealTimeClockModal } from './RealTimeClockModal';
import { WeatherOverlay } from './WeatherOverlay';
import { PlusModal } from './PlusModal';
import { ActiveRoomWidget } from '../rooms/ActiveRoomWidget';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lamp,
  Flame,
  Clock,
  BarChart2,
  ChevronDown,
  Timer as TimerIcon,
  Maximize2,
  CloudRain,
  Music,
  Image as ImageIcon,
  FileText,
  Users,
  MessageSquare,
  Zap,
  History,
  ListTodo,
  X,
  Calendar as CalendarIcon,
  DoorOpen,
  Radio,
  Video,
  Trophy,
  Activity,
  Flag,
  ExternalLink,
} from 'lucide-react';

interface FocusCanvasProps {
  userName?: string;
  userInitials?: string;
  onLogout?: () => void;
}

export const FocusCanvas: React.FC<FocusCanvasProps> = ({
  userName = 'Md Mozammi',
  userInitials = 'MM',
  onLogout,
}) => {
  // Stores
  const { mode, setMode, setTimeLeft, setTotalDuration, setIsActive, timeLeft, isActive, toggleTimer, tick, selectedTag, setSelectedTag, activeTaskTitle, setActiveTaskTitle, addTime, subtractTime } = useTimerStore();
  const { activeRoom } = useRoomStore();
  const { tasks, fetchTasks } = useTaskStore();

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // Sync active task title with top uncompleted task if none selected
  useEffect(() => {
    if (!activeTaskTitle) {
      const firstActive = tasks.find((t) => !t.isCompleted);
      if (firstActive) {
        setActiveTaskTitle(firstActive.title);
      }
    }
  }, [tasks, activeTaskTitle]);

  const navigate = useNavigate();
  // Local state for active overlays
  const [currentScene, setCurrentScene] = useState<FocusScene>(DEFAULT_FOCUS_SCENES[0]);
  const [sceneBrightness, setSceneBrightness] = useState<number>(75);
  const [taskText, setTaskText] = useState<string>('What are you working on?');
  const [isEditingTask, setIsEditingTask] = useState<boolean>(false);
  const [isTagOpen, setIsTagOpen] = useState<boolean>(false);

  // Modals & Panels visibility
  const [isTimerModalOpen, setIsTimerModalOpen] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<'timer' | 'stopwatch'>('timer');
  const [isDeepFocus, setIsDeepFocus] = useState<boolean>(true);

  const [isMediaPanelOpen, setIsMediaPanelOpen] = useState<boolean>(false);
  const [isScenePickerOpen, setIsScenePickerOpen] = useState<boolean>(false);
  const [isFriendsModalOpen, setIsFriendsModalOpen] = useState<boolean>(false);
  const [isActivitiesModalOpen, setIsActivitiesModalOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState<boolean>(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState<boolean>(false);
  const [isChatPanelOpen, setIsChatPanelOpen] = useState<boolean>(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [isFocusRoomsModalOpen, setIsFocusRoomsModalOpen] = useState<boolean>(false);
  const [isRainSoundPlaying, setIsRainSoundPlaying] = useState<boolean>(false);
  const [isStreakPopoverOpen, setIsStreakPopoverOpen] = useState<boolean>(false);
  const [isClockedIn, setIsClockedIn] = useState<boolean>(false);
  const [selectedWeather, setSelectedWeather] = useState<string>('none');
  const [isPlusModalOpen, setIsPlusModalOpen] = useState<boolean>(false);
  const [sceneBlur, setSceneBlur] = useState<number>(0);
  const [isMinimalDisplayMode, setIsMinimalDisplayMode] = useState<boolean>(false);
  const [isRealTimeMode, setIsRealTimeMode] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Real-Time Clock Interval
  useEffect(() => {
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // Timer Tick Effect
  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, tick]);

  // Format Time Numerals
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const tagsList = ['Study', 'Coding', 'Reading', 'Design', 'Writing', 'Deep Work'];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-sans text-white select-none">
      {/* Background Focus Scene (Motion Video or Still Image) */}
      {currentScene.type === 'motion' && currentScene.src.endsWith('.mp4') ? (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out scale-105"
            style={{
              backgroundImage: `url(${currentScene.thumbnail || currentScene.src})`,
              filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)`,
            }}
          />
          <video
            key={currentScene.id}
            src={currentScene.src}
            autoPlay
            loop
            muted
            playsInline
            onCanPlay={(e) => {
              e.currentTarget.play().catch(() => {});
            }}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out"
            style={{ filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)` }}
          />
        </div>
      ) : (
        <div
          key={currentScene.id}
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out"
          style={{
            backgroundImage: `url(${currentScene.src})`,
            filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)`,
          }}
        />
      )}

      {/* Weather Effect Canvas Overlay */}
      <WeatherOverlay type={selectedWeather} />

      {/* Dim Overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* TOP BAR */}
      {!isMinimalDisplayMode && (
        <header className="relative z-30 flex items-center justify-between px-8 py-6">
        {/* Top-Left Branding & Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 font-bold tracking-tight text-xl text-white drop-shadow-md">
            <Lamp className="w-6 h-6 text-white/90" />
            <span>DeepStudy</span>
          </div>

          {/* Deep Focus Dark Pill */}
          <div className="flex items-center gap-1.5 bg-black/35 border border-white/10 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs backdrop-blur-md">
            <Radio className="w-3.5 h-3.5 text-white/80" />
            <span>Deep Focus</span>
          </div>

          {/* Clock In / Clock Out Pill */}
          <button
            onClick={() => {
              setIsClockedIn(!isClockedIn);
              if (!isClockedIn) {
                toast.success('Clocked in! Focus session logged.');
              } else {
                toast.info('Clocked out. Session saved!');
              }
            }}
            className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-1 rounded-full shadow-xs backdrop-blur-md transition-all cursor-pointer ${
              isClockedIn
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 ring-1 ring-emerald-500/30'
                : 'bg-black/35 hover:bg-black/55 text-white/70 hover:text-white border border-white/10'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-emerald-400 animate-pulse' : 'bg-white/40'}`} />
            <span>{isClockedIn ? 'Clocked In' : 'Clock In'}</span>
          </button>
        </div>

        {/* Top-Right Utility Cluster */}
        <div className="flex items-center gap-2 relative">
          {/* Streak pill button */}
          <button
            onClick={() => setIsStreakPopoverOpen(!isStreakPopoverOpen)}
            className="h-9 flex items-center gap-1.5 bg-black/35 hover:bg-black/55 border border-white/10 px-3 rounded-xl text-xs font-semibold text-white backdrop-blur-md transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-white fill-white/20" />
            <span>1</span>
          </button>

          {/* Floating Streak Popover Card matching Reference Screenshot */}
          <AnimatePresence>
            {isStreakPopoverOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="fixed top-16 right-52 z-50 w-64 bg-[#2b3136]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-5 text-white shadow-2xl select-none font-sans space-y-3"
              >
                <p className="text-xs font-semibold text-white/70">You are on</p>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-4xl font-extrabold text-white tracking-tight">1</h3>
                    <p className="text-xs text-white/60 font-medium">streak day</p>
                  </div>
                  <Flame className="w-12 h-12 text-amber-500 fill-amber-500 drop-shadow-md" />
                </div>

                <div className="bg-[#21262a] border border-white/5 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold mt-2">
                  <span className="text-white/70">Best Streak</span>
                  <div className="flex items-center gap-1.5 text-white">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>1 day</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Activities / Analytics trigger button (Placed directly left of Leaderboard icon) */}
          <IconButton
            icon={<Activity className="w-4 h-4 text-white/80" />}
            label="Activities"
            isActive={isActivitiesModalOpen}
            onClick={() => setIsActivitiesModalOpen(true)}
          />

          {/* Leaderboard trigger button */}
          <IconButton
            icon={<BarChart2 className="w-4 h-4 text-white/80" />}
            label="Leaderboard"
            isActive={isLeaderboardOpen}
            onClick={() => setIsLeaderboardOpen(true)}
          />

          {/* Video Camera / Focus Rooms trigger button */}
          <IconButton
            icon={<Video className="w-4 h-4 text-white/80" />}
            label="Focus Rooms"
            isActive={isFocusRoomsModalOpen}
            onClick={() => setIsFocusRoomsModalOpen(true)}
          />

          {/* Profile Name pill */}
          <button
            onClick={() => setIsProfilePanelOpen(true)}
            className="h-9 flex items-center gap-2 bg-black/35 hover:bg-black/55 border border-white/10 px-3.5 rounded-xl text-xs font-semibold text-white backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>{userName}</span>
          </button>

          {/* Avatar Dropdown Trigger */}
          <button
            onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
            className="h-9 w-9 rounded-full bg-black text-white font-extrabold text-xs flex items-center justify-center border border-white/20 shadow-md hover:scale-105 transition-transform cursor-pointer"
          >
            {userInitials}
          </button>
        </div>
      </header>
      )}

      {/* CENTER FOCUS WORKSPACE */}
      <main className="relative z-20 h-[calc(100vh-160px)] flex flex-col items-center justify-center text-center space-y-5">
        {isRealTimeMode ? (
          <div className="flex flex-col items-center justify-center space-y-3">
            {/* Giant Live Real Time Hours & Minutes */}
            <div className="font-sans font-extrabold tracking-tight text-white drop-shadow-2xl leading-none select-none text-[140px] sm:text-[180px]">
              {String(currentTime.getHours()).padStart(2, '0')}
              <span className="animate-pulse px-1 text-white/80">:</span>
              {String(currentTime.getMinutes()).padStart(2, '0')}
            </div>

            {/* Live Seconds & AM/PM */}
            <div className="flex items-center gap-3 text-white/80 font-mono font-bold text-xl sm:text-2xl pt-1">
              <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-xl text-white">
                :{String(currentTime.getSeconds()).padStart(2, '0')}
              </span>
              <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-xl uppercase">
                {currentTime.getHours() >= 12 ? 'PM' : 'AM'}
              </span>
            </div>

            {/* Live Date */}
            <div className="text-white/80 font-semibold text-sm sm:text-base pt-2">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        ) : (
          <>
            {/* Tag Selector Pill */}
            {!isMinimalDisplayMode && (
              <div className="relative">
                <button
                  onClick={() => setIsTagOpen(!isTagOpen)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-1.5 rounded-full text-xs font-semibold text-white backdrop-blur-md transition-all cursor-pointer"
                >
                  <span>{selectedTag ? selectedTag : 'Select a tag'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/70" />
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

            {/* 3 Interactive Mode Preset Dots (Dot 1 = 25m, Dot 2 = 5m, Dot 3 = 15m) */}
            {!isMinimalDisplayMode && (
              <div className="flex items-center gap-3 pt-1 relative z-30">
                {/* 1st Dot: 25 min Focus */}
                <button
                  onClick={() => {
                    setMode('pomodoro');
                    setTimeLeft(25 * 60);
                    setTotalDuration(25 * 60);
                    setIsActive(false);
                    toast.info('25m Focus');
                  }}
                  className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
                    mode === 'pomodoro'
                      ? 'bg-white ring-2 ring-white/60 scale-110'
                      : 'bg-white/35 hover:bg-white/70'
                  }`}
                  title="1st Dot: Set to 25 min Focus"
                />
                {/* 2nd Dot: 5 min Short Break */}
                <button
                  onClick={() => {
                    setMode('short-break');
                    setTimeLeft(5 * 60);
                    setTotalDuration(5 * 60);
                    setIsActive(false);
                    toast.info('5m Break');
                  }}
                  className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
                    mode === 'short-break'
                      ? 'bg-white ring-2 ring-white/60 scale-110'
                      : 'bg-white/35 hover:bg-white/70'
                  }`}
                  title="2nd Dot: Set to 5 min Short Break"
                />
                {/* 3rd Dot: 15 min Long Break */}
                <button
                  onClick={() => {
                    setMode('long-break');
                    setTimeLeft(15 * 60);
                    setTotalDuration(15 * 60);
                    setIsActive(false);
                    toast.info('15m Break');
                  }}
                  className={`w-4 h-4 rounded-full transition-all cursor-pointer shadow-md ${
                    mode === 'long-break'
                      ? 'bg-white ring-2 ring-white/60 scale-110'
                      : 'bg-white/35 hover:bg-white/70'
                  }`}
                  title="3rd Dot: Set to 15 min Long Break"
                />
              </div>
            )}

            {/* Centered Timer Numerals */}
            <div
              onClick={() => {
                if (isMinimalDisplayMode) toggleTimer();
              }}
              className={`font-sans font-extrabold tracking-tight text-white drop-shadow-2xl leading-none select-none text-[140px] sm:text-[180px] ${
                isMinimalDisplayMode ? 'cursor-pointer' : ''
              }`}
              title={isMinimalDisplayMode ? 'Click to Start/Pause' : ''}
            >
              {formattedTime}
            </div>

            {/* Minute Adjustment Pills (-5, -1, +1, +5, +10) - Hidden in Stopwatch mode */}
            {!isMinimalDisplayMode && mode !== 'stopwatch' && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
                <button
                  onClick={() => subtractTime(300)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
                  title="Subtract 5 minutes"
                >
                  -5
                </button>
                <button
                  onClick={() => subtractTime(60)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
                  title="Subtract 1 minute"
                >
                  -1
                </button>
                <span className="text-white/30 text-xs font-bold px-1">|</span>
                <button
                  onClick={() => addTime(60)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
                  title="Add 1 minute"
                >
                  +1
                </button>
                <button
                  onClick={() => addTime(300)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
                  title="Add 5 minutes"
                >
                  +5
                </button>
                <button
                  onClick={() => addTime(600)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-0.5 rounded-md backdrop-blur-md transition-colors cursor-pointer"
                  title="Add 10 minutes"
                >
                  +10
                </button>
              </div>
            )}

            {/* Current Task Prompt */}
            {!isMinimalDisplayMode && (
              <div
                onClick={() => setIsTaskModalOpen(true)}
                className="flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white bg-white/5 hover:bg-white/15 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-white/70" />
                <span>{activeTaskTitle}</span>
              </div>
            )}

            {/* Controls Row */}
            {!isMinimalDisplayMode && (
              <div className="flex items-center gap-4 pt-2">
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
          </>
        )}
      </main>

      {/* BOTTOM DOCK NAVIGATION */}
      <footer className="relative z-30 flex items-center justify-between px-8 py-6">
        {/* Bottom-Left Utility Dock */}
        {!isMinimalDisplayMode ? (
          <div className="flex items-center gap-3">
            <IconButton
              icon={<ListTodo className="w-5 h-5" />}
              label="Focus Tasks"
              isActive={isTaskModalOpen}
              onClick={() => setIsTaskModalOpen(true)}
            />
            <IconButton
              icon={<CloudRain className="w-5 h-5" />}
              label="Weather Sounds"
              isActive={isRainSoundPlaying}
              onClick={() => setIsRainSoundPlaying(!isRainSoundPlaying)}
            />
            <IconButton
              icon={isMediaPanelOpen ? <X className="w-5 h-5" /> : <Music className="w-5 h-5" />}
              label="Media Player"
              isActive={isMediaPanelOpen}
              onClick={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
            />
            <IconButton
              icon={<ImageIcon className="w-5 h-5" />}
              label="Focus Scene Picker"
              isActive={isScenePickerOpen}
              onClick={() => setIsScenePickerOpen(true)}
            />
            <IconButton
              icon={<FileText className="w-5 h-5" />}
              label="Notes & Tasks"
              onClick={() => navigate('/tasks')}
            />
          </div>
        ) : (
          <div />
        )}

        {/* Bottom-Right Utility Dock */}
        <div className="flex items-center gap-2.5">
          <IconButton
            icon={<Users className="w-5 h-5 text-white/80" />}
            label="Focus Friends"
            isActive={isFriendsModalOpen}
            onClick={() => setIsFriendsModalOpen(true)}
          />
          <IconButton
            icon={<MessageSquare className="w-5 h-5 text-white/80" />}
            label="Room Chat"
            isActive={isChatPanelOpen}
            onClick={() => setIsChatPanelOpen(!isChatPanelOpen)}
          />
          <IconButton
            icon={<Zap className="w-5 h-5" />}
            label="Deep Focus Mode"
            isActive={isDeepFocus}
            activeClassName="bg-[#f2d5e5] text-slate-900 font-bold shadow-lg"
            onClick={() => setIsDeepFocus(!isDeepFocus)}
          />
          <IconButton
            icon={<History className="w-5 h-5 text-white/80" />}
            label={isRealTimeMode ? "Focus Timer View" : "Real-Time Clock View"}
            isActive={isRealTimeMode}
            activeClassName="bg-white text-slate-900 font-bold shadow-lg"
            onClick={() => {
              setIsRealTimeMode(!isRealTimeMode);
              if (!isRealTimeMode) {
                toast.info('Switched to Real-Time Clock Mode');
              } else {
                toast.info('Returned to Focus Timer View');
              }
            }}
          />
        </div>
      </footer>

      {/* FLOATING BOTTOM-RIGHT ACTIVE ROOM CARD WIDGET */}
      <ActiveRoomWidget onOpenRoom={() => setIsFocusRoomsModalOpen(true)} positionClassName="bottom-20 right-6" />

      {/* OVERLAY MODALS & DRAWERS */}
      <TimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        mode={mode === 'stopwatch' ? 'stopwatch' : 'timer'}
        onModeChange={(m) => {
          setTimerMode(m);
          setMode(m === 'stopwatch' ? 'stopwatch' : 'pomodoro');
        }}
        isDeepFocus={isDeepFocus}
        onToggleDeepFocus={setIsDeepFocus}
      />

      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />

      <FocusRoomsModal
        isOpen={isFocusRoomsModalOpen}
        onClose={() => setIsFocusRoomsModalOpen(false)}
      />

      <MediaPanel isOpen={isMediaPanelOpen} onClose={() => setIsMediaPanelOpen(false)} />

      <ScenePickerModal
        isOpen={isScenePickerOpen}
        onClose={() => setIsScenePickerOpen(false)}
        currentSceneId={currentScene.id}
        onSelectScene={setCurrentScene}
        sceneBrightness={sceneBrightness}
        onChangeBrightness={setSceneBrightness}
        sceneBlur={sceneBlur}
        onChangeBlur={setSceneBlur}
        selectedWeather={selectedWeather}
        onSelectWeather={setSelectedWeather}
        onOpenPlusModal={() => {
          setIsScenePickerOpen(false);
          setIsPlusModalOpen(true);
        }}
      />

      <PlusModal 
        isOpen={isPlusModalOpen} 
        onClose={() => setIsPlusModalOpen(false)} 
      />

      <FriendsModal isOpen={isFriendsModalOpen} onClose={() => setIsFriendsModalOpen(false)} />

      <ActivitiesSummaryModal
        isOpen={isActivitiesModalOpen}
        onClose={() => setIsActivitiesModalOpen(false)}
        isClockedIn={isClockedIn}
        onToggleClockIn={() => {
          const nextState = !isClockedIn;
          setIsClockedIn(nextState);
          if (nextState) {
            toast.success('Clocked in! Focus session logged.');
          } else {
            toast.info('Clocked out. Session saved!');
          }
        }}
      />

      <LeaderboardModal isOpen={isLeaderboardOpen} onClose={() => setIsLeaderboardOpen(false)} />

      <ProfilePanel
        isOpen={isProfilePanelOpen}
        onClose={() => setIsProfilePanelOpen(false)}
        user={{ name: userName, about: '', roomHandle: 'study-nest-8750-ve7' }}
      />

      <AccountMenu
        isOpen={isAccountMenuOpen}
        onClose={() => setIsAccountMenuOpen(false)}
        userName={userName}
        onOpenProfile={() => setIsProfilePanelOpen(true)}
        onOpenFriends={() => setIsFriendsModalOpen(true)}
        onOpenCalendar={() => setIsCalendarModalOpen(true)}
        onOpenSettings={() => navigate('/settings')}
        onLogout={onLogout}
      />

      <ChatPanel isOpen={isChatPanelOpen} onClose={() => setIsChatPanelOpen(false)} />
    </div>
  );
};
