import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useTimerStore } from '../../store/useTimerStore';
import { useRoomStore } from '../../store/useRoomStore';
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
import { ActiveRoomWidget } from '../rooms/ActiveRoomWidget';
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
  const { timeLeft, isActive, toggleTimer, tick, selectedTag, setSelectedTag } = useTimerStore();
  const { activeRoom } = useRoomStore();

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
      {/* Background Focus Scene Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out"
        style={{
          backgroundImage: `url(${currentScene.src})`,
          filter: `brightness(${sceneBrightness}%)`,
        }}
      />

      {/* Dim Overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* TOP BAR */}
      <header className="relative z-30 flex items-center justify-between px-8 py-6">
        {/* Top-Left Branding & Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 font-bold tracking-tight text-xl text-white drop-shadow-md">
            <Lamp className="w-6 h-6 text-white/90" />
            <span>DeepStudy</span>
          </div>

          {/* Deep Focus Green Pill */}
          <div className="flex items-center gap-1.5 bg-emerald-500 border border-emerald-400 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            <span className="w-2 h-2 rounded-full bg-white/90 animate-pulse" />
            <span>Deep Focus</span>
          </div>
        </div>

        {/* Top-Right Utility Cluster */}
        <div className="flex items-center gap-2">
          {/* Streak pill */}
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold text-white/90 backdrop-blur-md">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>1</span>
          </div>

          {/* Focus time today pill */}
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold text-white/90 backdrop-blur-md">
            <Clock className="w-3.5 h-3.5 text-white/70" />
            <span>0m</span>
          </div>

          {/* Calendar popup trigger button */}
          <IconButton
            icon={<CalendarIcon className="w-4 h-4" />}
            label="Focus Calendar"
            isActive={isCalendarModalOpen}
            onClick={() => setIsCalendarModalOpen(true)}
          />

          {/* Leaderboard trigger button */}
          <IconButton
            icon={<BarChart2 className="w-4 h-4" />}
            label="Leaderboard"
            isActive={isLeaderboardOpen}
            onClick={() => setIsLeaderboardOpen(true)}
          />

          {/* Profile Name pill */}
          <button
            onClick={() => setIsProfilePanelOpen(true)}
            className="flex items-center gap-2 bg-black/40 hover:bg-black/60 border border-white/10 px-4 py-1.5 rounded-xl text-xs font-semibold text-white/90 backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>{userName}</span>
          </button>

          {/* Avatar Dropdown Trigger */}
          <button
            onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
            className="w-9 h-9 rounded-full bg-white text-black font-extrabold text-xs flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
          >
            {userInitials}
          </button>
        </div>
      </header>

      {/* CENTER FOCUS WORKSPACE */}
      <main className="relative z-20 h-[calc(100vh-160px)] flex flex-col items-center justify-center text-center space-y-6">
        {/* Tag Selector Pill */}
        <div className="relative">
          <button
            onClick={() => setIsTagOpen(!isTagOpen)}
            className="flex items-center gap-2 bg-black/50 hover:bg-black/70 border border-white/15 px-4 py-1.5 rounded-full text-xs font-semibold text-white/90 backdrop-blur-md transition-all cursor-pointer"
          >
            <span>{selectedTag ? selectedTag : 'Select a tag'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-white/60" />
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

        {/* Massive Centered Timer Numerals */}
        <div className="text-[140px] sm:text-[180px] font-extrabold tracking-tighter text-white drop-shadow-2xl leading-none select-none">
          {formattedTime}
        </div>

        {/* Current Task Editable Prompt */}
        <div className="flex items-center gap-2 text-sm font-semibold text-white/90 bg-black/30 border border-white/10 px-5 py-2 rounded-full backdrop-blur-md">
          <ListTodo className="w-4 h-4 text-white/70" />
          {isEditingTask ? (
            <input
              type="text"
              autoFocus
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              onBlur={() => setIsEditingTask(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setIsEditingTask(false);
              }}
              className="bg-transparent border-b border-white text-white focus:outline-none text-center"
            />
          ) : (
            <span
              onClick={() => setIsEditingTask(true)}
              className="cursor-pointer hover:text-white transition-colors"
            >
              {taskText}
            </span>
          )}
        </div>

        {/* Controls Row */}
        <div className="flex items-center gap-4 pt-2">
          {/* Left: Timer/Stopwatch Modal Toggle */}
          <IconButton
            icon={<TimerIcon className="w-5 h-5" />}
            size="lg"
            label="Timer Settings"
            onClick={() => setIsTimerModalOpen(true)}
          />

          {/* Center: Large White Start/Pause Button */}
          <PrimaryButton size="lg" onClick={toggleTimer} className="min-w-[160px]">
            {isActive ? 'Pause' : 'Start'}
          </PrimaryButton>

          {/* Right: Pop-out external window action */}
          <IconButton
            icon={<Maximize2 className="w-5 h-5" />}
            size="lg"
            label="Fullscreen / Pop-out"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
              } else {
                document.exitFullscreen();
              }
            }}
          />
        </div>
      </main>

      {/* BOTTOM DOCK NAVIGATION */}
      <footer className="relative z-30 flex items-center justify-between px-8 py-6">
        {/* Bottom-Left Utility Dock */}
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

        {/* Bottom-Right Utility Dock */}
        <div className="flex items-center gap-3">
          <IconButton
            icon={<DoorOpen className="w-5 h-5" />}
            label={activeRoom ? `Focus Room: ${activeRoom.name}` : 'Focus Rooms'}
            isActive={isFocusRoomsModalOpen || !!activeRoom}
            onClick={() => setIsFocusRoomsModalOpen(true)}
          />
          <IconButton
            icon={<Users className="w-5 h-5" />}
            label="Focus Friends"
            isActive={isFriendsModalOpen}
            onClick={() => setIsFriendsModalOpen(true)}
          />
          <IconButton
            icon={<MessageSquare className="w-5 h-5" />}
            label="Room Chat"
            isActive={isChatPanelOpen}
            onClick={() => setIsChatPanelOpen(!isChatPanelOpen)}
          />
          <IconButton
            icon={<Zap className="w-5 h-5" />}
            label="Deep Focus Mode"
            isActive={isDeepFocus}
            activeClassName="bg-rose-400/20 border-rose-400/30 text-rose-300"
            onClick={() => setIsDeepFocus(!isDeepFocus)}
          />
          <IconButton
            icon={<History className="w-5 h-5" />}
            label="Activities Summary"
            isActive={isActivitiesModalOpen}
            onClick={() => setIsActivitiesModalOpen(true)}
          />
        </div>
      </footer>

      {/* FLOATING BOTTOM-RIGHT ACTIVE ROOM CARD WIDGET */}
      <ActiveRoomWidget onOpenRoom={() => setIsFocusRoomsModalOpen(true)} positionClassName="bottom-20 right-6" />

      {/* OVERLAY MODALS & DRAWERS */}
      <TimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        mode={timerMode}
        onModeChange={setTimerMode}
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
      />

      <FriendsModal isOpen={isFriendsModalOpen} onClose={() => setIsFriendsModalOpen(false)} />

      <ActivitiesSummaryModal
        isOpen={isActivitiesModalOpen}
        onClose={() => setIsActivitiesModalOpen(false)}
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
