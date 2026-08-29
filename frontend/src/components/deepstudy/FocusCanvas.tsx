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
import { BackgroundRenderer } from './focuscanvas/BackgroundRenderer';
import { TopUtilityBar } from './focuscanvas/TopUtilityBar';
import { TimerDisplay } from './focuscanvas/TimerDisplay';
import { BottomDock } from './focuscanvas/BottomDock';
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
      <BackgroundRenderer
        currentScene={currentScene}
        sceneBrightness={sceneBrightness}
        sceneBlur={sceneBlur}
        selectedWeather={selectedWeather}
      />

      <TopUtilityBar
        isMinimalDisplayMode={isMinimalDisplayMode}
        isClockedIn={isClockedIn}
        setIsClockedIn={setIsClockedIn}
        isStreakPopoverOpen={isStreakPopoverOpen}
        setIsStreakPopoverOpen={setIsStreakPopoverOpen}
        isActivitiesModalOpen={isActivitiesModalOpen}
        setIsActivitiesModalOpen={setIsActivitiesModalOpen}
        isLeaderboardOpen={isLeaderboardOpen}
        setIsLeaderboardOpen={setIsLeaderboardOpen}
        isFocusRoomsModalOpen={isFocusRoomsModalOpen}
        setIsFocusRoomsModalOpen={setIsFocusRoomsModalOpen}
        userName={userName}
        setIsProfilePanelOpen={setIsProfilePanelOpen}
      />

      <main className="relative z-20 flex flex-col items-center justify-center h-[calc(100vh-160px)] -mt-8">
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
          <TimerDisplay
            isMinimalDisplayMode={isMinimalDisplayMode}
            mode={mode}
            formattedTime={formattedTime}
            selectedTag={selectedTag}
            tagsList={tagsList}
            activeTaskTitle={activeTaskTitle}
            isActive={isActive}
            setSelectedTag={setSelectedTag}
            setMode={setMode}
            setTimeLeft={setTimeLeft}
            setTotalDuration={setTotalDuration}
            setIsActive={setIsActive}
            toggleTimer={toggleTimer}
            subtractTime={subtractTime}
            addTime={addTime}
            setIsTaskModalOpen={setIsTaskModalOpen}
            setIsTimerModalOpen={setIsTimerModalOpen}
            currentScene={currentScene}
          />
        )}
      </main>

      <BottomDock
        isMinimalDisplayMode={isMinimalDisplayMode}
        isTaskModalOpen={isTaskModalOpen}
        setIsTaskModalOpen={setIsTaskModalOpen}
        isRainSoundPlaying={isRainSoundPlaying}
        setIsRainSoundPlaying={setIsRainSoundPlaying}
        isMediaPanelOpen={isMediaPanelOpen}
        setIsMediaPanelOpen={setIsMediaPanelOpen}
        isScenePickerOpen={isScenePickerOpen}
        setIsScenePickerOpen={setIsScenePickerOpen}
        isFriendsModalOpen={isFriendsModalOpen}
        setIsFriendsModalOpen={setIsFriendsModalOpen}
        isChatPanelOpen={isChatPanelOpen}
        setIsChatPanelOpen={setIsChatPanelOpen}
        isDeepFocus={isDeepFocus}
        setIsDeepFocus={setIsDeepFocus}
        isRealTimeMode={isRealTimeMode}
        setIsRealTimeMode={setIsRealTimeMode}
      />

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
