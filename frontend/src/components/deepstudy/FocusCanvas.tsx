import React, { useState, useEffect, useMemo } from 'react';
import { useTimerStore } from '../../store/useTimerStore';
import { useTaskStore } from '../../store/useTaskStore';
import { useHistoryStore } from '../../store/useHistoryStore';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '../../styles/DeepStudyTokens';
import { TimerModal } from './TimerModal';
import { MediaPanel } from './MediaPanel';
import { ScenePickerModal } from './ScenePickerModal';
import { FriendsModal } from './FriendsModal';
import { ActivitiesSummaryModal } from './ActivitiesSummaryModal';
import { ClockInOutModal } from './ClockInOutModal';
import { LeaderboardModal } from './LeaderboardModal';
import { ProfilePanel } from './ProfilePanel';
import { AccountMenu } from './AccountMenu';
import { ChatPanel } from './ChatPanel';
import { CalendarModal } from './CalendarModal';
import { TaskModal } from './TaskModal';
import { FocusRoomsModal } from './FocusRoomsModal';
import { UserProfileModal } from './UserProfileModal';
import { EditProfileModal } from './EditProfileModal';
import { SettingsModal } from './SettingsModal';
import { PlusModal } from './PlusModal';
import { WhiteNoisesModal } from './WhiteNoisesModal';
import { JournalModal } from './JournalModal';
import { AiStudyModal } from './AiStudyModal';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

import { BackgroundRenderer } from './focuscanvas/BackgroundRenderer';
import { TopUtilityBar } from './focuscanvas/TopUtilityBar';
import { TimerDisplay } from './focuscanvas/TimerDisplay';
import { BottomDock } from './focuscanvas/BottomDock';
import { CardSidebar, type SidebarSection } from '../sidebar/CardSidebar';
import { useNoteStore } from '@/store/useNoteStore';
import { useRoomStore } from '../../store/useRoomStore';
import { FloatingParticipantsList } from '../rooms/focusroom/FloatingParticipantsList';
import { RoomChat } from '../rooms/focusroom/RoomChat';
import { EarlyBirdClaimBanner } from '@/components/billing/EarlyBirdClaimBanner';

interface FocusCanvasProps {
  userName?: string;
  userInitials?: string;
  onLogout?: () => void;
}

import { resolveRoomScene } from '../rooms/focusroom/roomScenes';

export const FocusCanvas: React.FC<FocusCanvasProps> = ({
  userName = 'Md Mozammi',
  onLogout,
}) => {
  // Stores
  const { mode, setMode, setTimeLeft, setTotalDuration, setIsActive, timeLeft, isActive, toggleTimer, tick, selectedTag, setSelectedTag, activeTaskTitle, setActiveTaskTitle, addTime, subtractTime, fetchUserTags } = useTimerStore();
  const { tasks, fetchTasks } = useTaskStore();
  const { clockEntries, addClockEntry, updateClockEntry } = useHistoryStore();
  const { user, updateUser } = useAuth();
  const activeRoom = useRoomStore((s) => s.activeRoom);

  // Fetch tasks and user tags on mount
  useEffect(() => {
    fetchTasks();
    fetchUserTags();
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

  // Local state for active overlays with localStorage persistence
  const [currentScene, setCurrentScene] = useState<FocusScene>(() => {
    try {
      const saved = localStorage.getItem('deepstudy_saved_scene_id');
      if (saved) {
        const found = DEFAULT_FOCUS_SCENES.find((s) => s.id === saved);
        if (found) return found;
      }
    } catch {}
    return DEFAULT_FOCUS_SCENES[0];
  });

  // Override background scene if in a focus room
  const activeScene = activeRoom ? resolveRoomScene(activeRoom.ambientPreset) : currentScene;

  const [sceneBrightness, setSceneBrightness] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('deepstudy_saved_brightness');
      if (saved) return Number(saved);
    } catch {}
    return 75;
  });

  useEffect(() => {
    try {
      if (currentScene?.id) {
        localStorage.setItem('deepstudy_saved_scene_id', currentScene.id);
      }
    } catch {}
  }, [currentScene]);

  useEffect(() => {
    try {
      localStorage.setItem('deepstudy_saved_brightness', String(sceneBrightness));
    } catch {}
  }, [sceneBrightness]);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState<boolean>(false);
  const [isDeepFocus, setIsDeepFocus] = useState<boolean>(true);

  const [isMediaPanelOpen, setIsMediaPanelOpen] = useState<boolean>(false);
  const [isScenePickerOpen, setIsScenePickerOpen] = useState<boolean>(false);
  const [isFriendsModalOpen, setIsFriendsModalOpen] = useState<boolean>(false);
  const [isActivitiesModalOpen, setIsActivitiesModalOpen] = useState<boolean>(false);
  const [isClockModalOpen, setIsClockModalOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [leaderboardInitialTab, setLeaderboardInitialTab] = useState<'rankings' | 'hubs'>('rankings');
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState<boolean>(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState<boolean>(false);
  const [isChatPanelOpen, setIsChatPanelOpen] = useState<boolean>(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [isFocusRoomsModalOpen, setIsFocusRoomsModalOpen] = useState<boolean>(false);
  const [isWhiteNoisesOpen, setIsWhiteNoisesOpen] = useState<boolean>(false);
  const [isJournalModalOpen, setIsJournalModalOpen] = useState<boolean>(false);
  const [isAiStudyModalOpen, setIsAiStudyModalOpen] = useState<boolean>(false);
  const [isStreakPopoverOpen, setIsStreakPopoverOpen] = useState<boolean>(false);
  const isClockedIn = clockEntries.some((e) => !e.clockOut);
  const activeClock = clockEntries.find((e) => !e.clockOut);
  const [selectedWeather, setSelectedWeather] = useState<string>('none');
  const [isPlusModalOpen, setIsPlusModalOpen] = useState<boolean>(false);
  const [isOwnProfileModalOpen, setIsOwnProfileModalOpen] = useState<boolean>(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [sceneBlur, setSceneBlur] = useState<number>(0);
  const [isMinimalDisplayMode, setIsMinimalDisplayMode] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('deepstudy_sidebar_open') === 'true';
    } catch {
      return false;
    }
  });
  const isNotesModalOpen = useNoteStore((s) => s.isNotesModalOpen);
  const setIsNotesModalOpen = useNoteStore((s) => s.setIsNotesModalOpen);

  useEffect(() => {
    try {
      localStorage.setItem('deepstudy_sidebar_open', String(isSidebarOpen));
    } catch {}
  }, [isSidebarOpen]);

  const sidebarSections: SidebarSection[] = [
    {
      title: 'Study',
      items: [
        { id: 'tasks', label: 'To-Do & Tasks', icon: 'tasks', active: isTaskModalOpen, onSelect: () => setIsTaskModalOpen(!isTaskModalOpen) },
        { id: 'notes', label: 'Notes', icon: 'notes', active: isNotesModalOpen, onSelect: () => setIsNotesModalOpen(!isNotesModalOpen) },
        { id: 'journal', label: 'Learning journal', icon: 'journal', active: isJournalModalOpen, onSelect: () => setIsJournalModalOpen(!isJournalModalOpen) },
        { id: 'ai', label: 'AI study', icon: 'aiStudy', active: isAiStudyModalOpen, onSelect: () => setIsAiStudyModalOpen(!isAiStudyModalOpen) },
        { id: 'calendar', label: 'Calendar', icon: 'calendar', active: isCalendarModalOpen, onSelect: () => setIsCalendarModalOpen(!isCalendarModalOpen) },
      ],
    },
    {
      title: 'Community',
      items: [
        { id: 'rooms', label: 'Focus rooms', icon: 'rooms', active: isFocusRoomsModalOpen, onSelect: () => setIsFocusRoomsModalOpen(!isFocusRoomsModalOpen) },
        { id: 'friends', label: 'Focus friends', icon: 'friends', active: isFriendsModalOpen, onSelect: () => setIsFriendsModalOpen(!isFriendsModalOpen) },
        { id: 'chat', label: 'Friends chat', icon: 'chat', active: isChatPanelOpen, onSelect: () => setIsChatPanelOpen(!isChatPanelOpen) },
        {
          id: 'leaderboard',
          label: 'Leaderboard',
          icon: 'leaderboard',
          active: isLeaderboardOpen && leaderboardInitialTab === 'rankings',
          onSelect: () => {
            setLeaderboardInitialTab('rankings');
            setIsLeaderboardOpen(true);
          },
        },
        {
          id: 'groups',
          label: 'Groups',
          icon: 'groups',
          active: isLeaderboardOpen && leaderboardInitialTab === 'hubs',
          onSelect: () => {
            setLeaderboardInitialTab('hubs');
            setIsLeaderboardOpen(true);
          },
        },
      ],
    },
    {
      title: 'Analysis',
      items: [
        {
          id: 'analytics',
          label: 'Analysis & Activity',
          icon: 'analytics',
          active: isActivitiesModalOpen,
          onSelect: () => setIsActivitiesModalOpen(!isActivitiesModalOpen),
        },
        {
          id: 'clock',
          label: 'Clock In / Out',
          icon: 'clockInOut',
          active: isClockModalOpen,
          onSelect: () => setIsClockModalOpen(!isClockModalOpen),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { id: 'profile', label: 'Profile', icon: 'profile', active: isOwnProfileModalOpen, onSelect: () => setIsOwnProfileModalOpen(true) },
        { id: 'settings', label: 'Settings', icon: 'settings', active: isSettingsModalOpen, onSelect: () => setIsSettingsModalOpen(true) },
        { id: 'plans', label: 'Plans', icon: 'plans', active: isPlusModalOpen, onSelect: () => setIsPlusModalOpen(true) },
      ],
    },
  ];
  const [isRealTimeMode, setIsRealTimeMode] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Keyboard shortcut 'm' for Zen Minimal Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          setIsMinimalDisplayMode((prev) => !prev);
          toast.info(!isMinimalDisplayMode ? 'Zen Mode Enabled (Press M to exit)' : 'Zen Mode Disabled');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMinimalDisplayMode]);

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
  // Note: Timer tick mechanism is centrally managed by GlobalTimer (mounted at root in App.tsx)


  // Format Time Numerals
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleToggleClockIn = async () => {
    if (!isClockedIn) {
      try {
        await addClockEntry({
          clockIn: new Date(),
          date: new Date().toLocaleDateString('en-CA'),
          breakTime: 0,
        });
      } catch {}
    } else if (activeClock) {
      try {
        await updateClockEntry(activeClock.id, { clockOut: new Date(), breakTime: 0 });
      } catch {}
    }
  };

  const ownProfileUser = useMemo(() => ({
    userId: user?._id || 'me',
    name: user?.name || userName,
    avatar: user?.picture || '',
    picture: user?.picture || '',
    points: user?.points ?? 10,
    gifts: user?.giftsCount ?? 0,
  }), [user?._id, user?.name, user?.picture, user?.points, user?.giftsCount, userName]);

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-black font-sans text-white select-none flex flex-col justify-between">
      <BackgroundRenderer
        currentScene={activeScene}
        sceneBrightness={sceneBrightness}
        sceneBlur={sceneBlur}
        selectedWeather={selectedWeather}
      />

      {/* Top Header & Offer Section */}
      <div className="relative z-30 shrink-0 w-full flex flex-col">
        <EarlyBirdClaimBanner />
        <TopUtilityBar
          isMinimalDisplayMode={isMinimalDisplayMode}
          isStreakPopoverOpen={isStreakPopoverOpen}
          setIsStreakPopoverOpen={setIsStreakPopoverOpen}
          setIsActivitiesModalOpen={setIsActivitiesModalOpen}
          setIsLeaderboardOpen={setIsLeaderboardOpen}
          setIsFocusRoomsModalOpen={setIsFocusRoomsModalOpen}
          userName={userName}
          setIsProfilePanelOpen={setIsProfilePanelOpen}
          isClockedIn={isClockedIn}
          onToggleClockIn={handleToggleClockIn}
          onOpenOwnProfile={() => setIsOwnProfileModalOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenPlansModal={() => setIsPlusModalOpen(true)}
          onOpenTasks={() => setIsTaskModalOpen(true)}
          onOpenFriends={() => setIsFriendsModalOpen(true)}
          onOpenClock={() => setIsClockModalOpen(true)}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
        />
      </div>

      <CardSidebar
        open={isSidebarOpen}
        onOpenChange={setIsSidebarOpen}
        sections={sidebarSections}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      {/* Main Timer Display */}
      <main className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-center">
        {isRealTimeMode ? (
          <div className="flex flex-col items-center justify-center animate-fade-in select-none">
            {/* Real-time Clock */}
            <div className="text-white/90 text-8xl md:text-[140px] font-bold tracking-tighter tabular-nums drop-shadow-2xl flex items-baseline">
              {String(currentTime.getHours() % 12 || 12).padStart(2, '0')}
              <span className="text-white/70 mx-1">:</span>
              <span className="text-white/90">
                {String(currentTime.getMinutes()).padStart(2, '0')}
              </span>
              <span className="text-4xl md:text-6xl text-white/50 ml-2 animate-pulse font-light">
                :{String(currentTime.getSeconds()).padStart(2, '0')}
              </span>
              <span className="bg-white/10 border border-white/15  px-4 py-2 rounded-xl uppercase text-2xl ml-4">
                {currentTime.getHours() >= 12 ? 'Pm' : 'Am'}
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
            currentScene={activeScene}
          />
        )}
      </main>

      <BottomDock
        isMinimalDisplayMode={isMinimalDisplayMode}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
        isTaskModalOpen={isTaskModalOpen}
        setIsTaskModalOpen={setIsTaskModalOpen}
        isNotesModalOpen={isNotesModalOpen}
        setIsNotesModalOpen={setIsNotesModalOpen}
        isWhiteNoisesOpen={isWhiteNoisesOpen}
        setIsWhiteNoisesOpen={setIsWhiteNoisesOpen}
        isMediaPanelOpen={isMediaPanelOpen}
        setIsMediaPanelOpen={setIsMediaPanelOpen}
        isScenePickerOpen={isScenePickerOpen}
        setIsScenePickerOpen={setIsScenePickerOpen}
        isDeepFocus={isDeepFocus}
        setIsDeepFocus={setIsDeepFocus}
        isRealTimeMode={isRealTimeMode}
        setIsRealTimeMode={setIsRealTimeMode}
        activeRoom={activeRoom}
        isClockedIn={isClockedIn}
        onToggleClockIn={handleToggleClockIn}
        isChatPanelOpen={isChatPanelOpen}
        setIsChatPanelOpen={setIsChatPanelOpen}
      />

      <WhiteNoisesModal
        isOpen={isWhiteNoisesOpen}
        onClose={() => setIsWhiteNoisesOpen(false)}
        onOpenPlusModal={() => {
          setIsWhiteNoisesOpen(false);
          setIsPlusModalOpen(true);
        }}
      />

      {/* FOCUS ROOM OVERLAYS */}
      {activeRoom && (
        <>
          <FloatingParticipantsList participants={activeRoom.participants || []} />
          <RoomChat />
        </>
      )}

      {/* OVERLAY MODALS & DRAWERS */}
      <TimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        mode={mode === 'stopwatch' ? 'stopwatch' : 'timer'}
        onModeChange={(m) => {
          setMode(m === 'stopwatch' ? 'stopwatch' : 'pomodoro');
        }}
        isDeepFocus={isDeepFocus}
        onToggleDeepFocus={setIsDeepFocus}
        isClockedIn={isClockedIn}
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
        onToggleClockIn={handleToggleClockIn}
      />

      <ClockInOutModal
        isOpen={isClockModalOpen}
        onClose={() => setIsClockModalOpen(false)}
        isClockedIn={isClockedIn}
        onToggleClockIn={handleToggleClockIn}
      />

      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        initialTab={leaderboardInitialTab}
      />

      <JournalModal
        isOpen={isJournalModalOpen}
        onClose={() => setIsJournalModalOpen(false)}
      />

      <AiStudyModal
        isOpen={isAiStudyModalOpen}
        onClose={() => setIsAiStudyModalOpen(false)}
      />

      <UserProfileModal
        isOpen={isOwnProfileModalOpen}
        onClose={() => setIsOwnProfileModalOpen(false)}
        user={ownProfileUser}
        onOpenEditProfile={() => {
          setIsOwnProfileModalOpen(false);
          setIsEditProfileModalOpen(true);
        }}
      />

      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        onOpenPublicProfile={() => {
          setIsEditProfileModalOpen(false);
          setIsOwnProfileModalOpen(true);
        }}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      <ProfilePanel
        isOpen={isProfilePanelOpen}
        onClose={() => setIsProfilePanelOpen(false)}
        user={{ name: userName, about: user?.bio || '', roomHandle: 'study-nest-8750-ve7' }}
        onSave={(data) => {
          updateUser({ name: data.name, bio: data.about });
        }}
      />

      <AccountMenu
        isOpen={isAccountMenuOpen}
        onClose={() => setIsAccountMenuOpen(false)}
        userName={userName}
        onOpenProfile={() => {
          setIsAccountMenuOpen(false);
          setIsOwnProfileModalOpen(true);
        }}
        onOpenTasks={() => {
          setIsAccountMenuOpen(false);
          setIsTaskModalOpen(true);
        }}
        onOpenActivities={() => {
          setIsAccountMenuOpen(false);
          setIsActivitiesModalOpen(true);
        }}
        onOpenLeaderboard={() => {
          setIsAccountMenuOpen(false);
          setIsLeaderboardOpen(true);
        }}
        onOpenFriends={() => {
          setIsAccountMenuOpen(false);
          setIsFriendsModalOpen(true);
        }}
        onOpenPlans={() => {
          setIsAccountMenuOpen(false);
          setIsPlusModalOpen(true);
        }}
        onOpenFocusRooms={() => {
          setIsAccountMenuOpen(false);
          setIsFocusRoomsModalOpen(true);
        }}
        onOpenCalendar={() => {
          setIsAccountMenuOpen(false);
          setIsCalendarModalOpen(true);
        }}
        onOpenClock={() => {
          setIsAccountMenuOpen(false);
          setIsClockModalOpen(true);
        }}
        onOpenSettings={() => {
          setIsAccountMenuOpen(false);
          setIsSettingsModalOpen(true);
        }}
        onToggleClockIn={handleToggleClockIn}
        isClockedIn={isClockedIn}
        onLogout={onLogout}
      />

      <ChatPanel
        isOpen={isChatPanelOpen}
        onClose={() => setIsChatPanelOpen(false)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
      />
    </div>
  );
};
