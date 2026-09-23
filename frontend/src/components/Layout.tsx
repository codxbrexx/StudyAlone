import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { TopBar } from './TopBar';
import { useState, useEffect } from 'react';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useTaskStore } from '@/store/useTaskStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useRoomStore } from '@/store/useRoomStore';
import { useDevice } from '@/context/DeviceContext';
import { useAuth } from '@/context/AuthContext';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { FocusCanvas } from './deepstudy/FocusCanvas';
import { useBadgeStore } from '@/store/useBadgeStore';
import { ActiveRoomWidget } from '@/components/rooms/ActiveRoomWidget';
import { NotesModal } from './deepstudy/NotesModal';
import { BottomMobileNav } from './BottomMobileNav';
import { EarlyBirdClaimBanner } from '@/components/billing/EarlyBirdClaimBanner';
import { BadgeUnlockModal } from '@/components/gamification/BadgeUnlockModal';

export const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { deviceType } = useDevice();
  const isScreenSmall = useMediaQuery('(max-width: 1023px)');
  const [sidebarOpen, setSidebarOpen] = useState(deviceType === 'desktop' && !isScreenSmall);

  const { fetchTasks } = useTaskStore();
  const { fetchHistory } = useHistoryStore();
  const { fetchSettings } = useSettingsStore();
  const { fetchXpSummary } = useBadgeStore();
  const { activeRoom } = useRoomStore();

  useEffect(() => {
    fetchTasks();
    fetchHistory();
    fetchSettings();
    fetchXpSummary();
  }, []);

  // Is Main StudyAlone Focus Canvas View?
  // Only /dashboard and /pomodoro show the immersive FocusCanvas workspace.
  // /study renders StudyPage (AI Hub) in the standard sidebar layout.
  //
  // A Focus Room detail page (/rooms/:roomId) is also immersive, but supplies its own
  // shell via <Outlet /> rather than FocusCanvas. The /rooms lobby stays in the
  // standard sidebar layout.
  const isRoomDetail = /^\/(rooms|focus-room)\/[^/]+$/.test(location.pathname);
  const isFocusView =
    location.pathname === '/dashboard' ||
    location.pathname === '/pomodoro' ||
    isRoomDetail;

  if (isFocusView) {
    const initials = user?.name
      ? user.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
      : 'DS';

    return (
      <TooltipProvider>
        <Sonner />
        <BadgeUnlockModal />
        {isRoomDetail ? (
          <Outlet />
        ) : (
          <FocusCanvas
            userName={user?.name || 'Md Mozammi'}
            userInitials={initials}
            onLogout={logout}
          />
        )}
        <NotesModal />
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <Sonner />
      <BadgeUnlockModal />
      <div className="min-h-screen flex w-full font-sans bg-[#1e1e1f] text-white relative">
        {sidebarOpen && (deviceType === 'mobile' || deviceType === 'tablet' || isScreenSmall) && (
          <div
            className="fixed inset-0 bg-black/80 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

        <div
          className={`flex-1 min-w-0 max-w-full flex flex-col transition-all duration-300 ml-0 overflow-x-hidden ${
            sidebarOpen ? 'lg:ml-[216px]' : 'lg:ml-16'
          }`}
        >
          {/* Top Promotional Strip */}
          <EarlyBirdClaimBanner />

          <div
            className={
              sidebarOpen && (deviceType === 'mobile' || deviceType === 'tablet' || isScreenSmall)
                ? 'hidden lg:block'
                : ''
            }
          >
            <TopBar onMenuClick={() => setSidebarOpen(true)} />
          </div>
          <main className="flex-1 p-4 md:p-6 pb-24 lg:pb-6 overflow-x-hidden overflow-y-auto bg-[#1e1e1f]">
            <div className="max-w-7xl w-full min-w-0 mx-auto h-full flex flex-col">
              <div className="flex-1 min-w-0 w-full">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Bottom mobile navigation — visible on all non-FocusCanvas authenticated routes */}
      <BottomMobileNav />

      <ActiveRoomWidget
        onOpenRoom={() => activeRoom && navigate(`/rooms/${activeRoom._id}`)}
      />
      <NotesModal />
    </TooltipProvider>
  );
};

