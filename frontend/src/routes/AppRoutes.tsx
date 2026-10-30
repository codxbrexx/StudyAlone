import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PublicOnlyRoute } from '@/components/PublicOnlyRoute';
// Lazy: Layout pulls in the whole authenticated app shell (Sidebar, TopBar,
// FocusCanvas, NotesModal + Quill editor, room store, badge/room widgets…).
// None of that is reachable from the public landing page, so keeping it out of
// the eager bundle removes ~370KB (recharts, dragged in only via a shared
// eventemitter3 dependency with Quill) and ~25KB of Quill CSS from every
// anonymous visitor's first load.
const Layout = lazy(() => import('@/components/Layout').then((m) => ({ default: m.Layout })));
import { LoadingPage } from '@/components/ui/LoadingPage';

import { LandingPageModern } from '@/pages/LandingPageModern';

// Lazy Loaded Pages
// Public & Authentication
const Login = lazy(() => import('@/pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('@/pages/Register').then((m) => ({ default: m.Register })));
const Plans = lazy(() => import('@/pages/Plans').then((m) => ({ default: m.Plans })));
const PublicPomodoroTimerPage = lazy(() =>
  import('@/pages/PublicPomodoroTimerPage').then((m) => ({ default: m.PublicPomodoroTimerPage }))
);
const PublicStudyRoomsPage = lazy(() =>
  import('@/pages/PublicStudyRoomsPage').then((m) => ({ default: m.PublicStudyRoomsPage }))
);
const PublicHubsPage = lazy(() =>
  import('@/pages/PublicHubsPage').then((m) => ({ default: m.PublicHubsPage }))
);
const PublicGuidesPage = lazy(() =>
  import('@/pages/PublicGuidesPage').then((m) => ({ default: m.PublicGuidesPage }))
);

// Legal & Compliance
const PrivacyPolicy = lazy(() =>
  import('@/pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsOfService = lazy(() =>
  import('@/pages/TermsOfService').then((m) => ({ default: m.TermsOfService }))
);
const CookieSettings = lazy(() =>
  import('@/pages/CookieSettings').then((m) => ({ default: m.CookieSettings }))
);

// Core Dashboard & Sidebar Pages
const Dashboard = lazy(() =>
  import('@/components/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const TaskManager = lazy(() =>
  import('@/components/TaskManager').then((m) => ({ default: m.TaskManager }))
);
const FocusRoomsPage = lazy(() =>
  import('@/pages/FocusRoomsPage').then((m) => ({ default: m.FocusRoomsPage }))
);
const FocusRoomPage = lazy(() =>
  import('@/pages/FocusRoomPage').then((m) => ({ default: m.FocusRoomPage }))
);
const LeaderboardPage = lazy(() =>
  import('@/pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const Analytics = lazy(() =>
  import('@/components/Analytics').then((m) => ({ default: m.Analytics }))
);
const SpotifyPanel = lazy(() =>
  import('@/components/SpotifyPanel').then((m) => ({ default: m.SpotifyPanel }))
);
const Calendar = lazy(() =>
  import('@/components/Calendar').then((m) => ({ default: m.Calendar }))
);
const StudyPage = lazy(() =>
  import('@/pages/StudyPage').then((m) => ({ default: m.StudyPage }))
);
const Settings = lazy(() =>
  import('@/components/Settings').then((m) => ({ default: m.Settings }))
);
const SpotifyCallback = lazy(() =>
  import('@/pages/SpotifyCallback').then((m) => ({ default: m.SpotifyCallback }))
);
const NotesPage = lazy(() =>
  import('@/pages/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const ProgressionPage = lazy(() =>
  import('@/pages/ProgressionPage').then((m) => ({ default: m.ProgressionPage }))
);
const JournalPage = lazy(() =>
  import('@/pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const Profile = lazy(() =>
  import('@/components/Profile').then((m) => ({ default: m.Profile }))
);
const ClockInOut = lazy(() =>
  import('@/components/ClockInOut').then((m) => ({ default: m.ClockInOut }))
);
const EditProfilePage = lazy(() =>
  import('@/pages/EditProfilePage').then((m) => ({ default: m.EditProfilePage }))
);
const FocusWidgetPage = lazy(() =>
  import('@/pages/FocusWidgetPage').then((m) => ({ default: m.FocusWidgetPage }))
);
const HubsPage = lazy(() =>
  import('@/pages/HubsPage').then((m) => ({ default: m.HubsPage }))
);

// Admin Control Panel
const AdminShell = lazy(() =>
  import('@/admin/components/layout/AdminShell').then((m) => ({ default: m.AdminShell }))
);
const AdminDashboard = lazy(() =>
  import('@/admin/pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const UserManagement = lazy(() =>
  import('@/admin/pages/UserManagement').then((m) => ({ default: m.UserManagement }))
);
const AuditLogsPage = lazy(() =>
  import('@/admin/pages/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage }))
);
const LiveActivityPage = lazy(() =>
  import('@/admin/pages/LiveActivityPage').then((m) => ({ default: m.LiveActivityPage }))
);
const SystemHealthPage = lazy(() =>
  import('@/admin/pages/SystemHealthPage').then((m) => ({ default: m.SystemHealthPage }))
);
const SystemSettingsPage = lazy(() =>
  import('@/admin/pages/SystemSettingsPage').then((m) => ({ default: m.SystemSettingsPage }))
);
const IssueReportsPage = lazy(() =>
  import('@/admin/pages/IssueReportsPage').then((m) => ({ default: m.IssueReportsPage }))
);

// Focus Room Route Alias Redirect
const FocusRoomAliasRedirect = () => {
  const { roomId } = useParams();
  return <Navigate to={roomId ? `/rooms/${roomId}` : '/rooms'} replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Routes>
        {/* PUBLIC STANDALONE ROUTES (no Layout, no auth required) */}
        <Route path="/widget" element={<FocusWidgetPage />} />

        {/* PUBLIC ONLY ROUTES */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<LandingPageModern />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* PUBLIC ACCESS / INFORMATION ROUTES */}
        <Route path="/plans" element={<Plans />} />
        <Route path="/plus" element={<Navigate to="/plans" replace />} />
        <Route path="/pomodoro-timer" element={<PublicPomodoroTimerPage />} />
        <Route path="/study-rooms" element={<PublicStudyRoomsPage />} />
        <Route path="/hubs" element={<PublicHubsPage />} />
        <Route path="/hubs/:streamId" element={<PublicHubsPage />} />
        <Route path="/guides" element={<PublicGuidesPage />} />
        <Route path="/guides/:slug" element={<PublicGuidesPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/cookie-settings" element={<CookieSettings />} />

        {/* PROTECTED AUTHENTICATED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<TaskManager />} />
            <Route path="/todo" element={<TaskManager />} />
            <Route path="/rooms" element={<FocusRoomsPage />} />
            <Route path="/rooms/:roomId" element={<FocusRoomPage />} />
            <Route path="/focus-room" element={<Navigate to="/rooms" replace />} />
            <Route path="/focus-room/:roomId" element={<FocusRoomAliasRedirect />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/spotify" element={<SpotifyPanel />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/study" element={<StudyPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/hubs" element={<HubsPage />} />
            <Route path="/progression" element={<ProgressionPage />} />
            <Route path="/achievements" element={<ProgressionPage />} />
            <Route path="/callback" element={<SpotifyCallback />} />

            {/* StudyAlone CANVAS INTEGRATED MODAL REDIRECTS (Unified Dashboard Experience) */}
            <Route path="/pomodoro" element={<Navigate to="/dashboard" replace />} />
            <Route path="/clock" element={<ClockInOut />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/profile/edit" element={<EditProfilePage />} />
          </Route>
        </Route>

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="audit" element={<AuditLogsPage />} />
          <Route path="live" element={<LiveActivityPage />} />
          <Route path="health" element={<SystemHealthPage />} />
          <Route path="support" element={<IssueReportsPage />} />
          <Route path="settings" element={<SystemSettingsPage />} />
        </Route>

        {/* WILDCARD FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};
