import {
  Activity,
  BarChart2,
  BookMarked,
  CalendarDays,
  Clock,
  Clock3,
  CloudRain,
  Crown,
  Flame,
  Focus,
  GraduationCap,
  ImageIcon,
  LogOut,
  Music,
  MessageSquare,
  MessageSquareText,
  PanelLeft,
  Settings,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Timer,
  Trophy,
  UserRound,
  Users,
  UsersRound,
  ListTodo,
  X,
  type LucideIcon,
} from 'lucide-react';

/**
 * Single source of truth for icons used by the dashboard controls.
 * Pick icons by meaning (`ICONS.timerView`), never by lucide name, so the same
 * concept looks the same in the dock, the sidebar and any future surface.
 */
export const ICONS = {
  // Focus session
  scenes: ImageIcon,
  whiteNoise: CloudRain,
  music: Music,
  tasks: ListTodo,
  notes: StickyNote,
  journal: BookMarked,
  aiStudy: Sparkles,
  calendar: CalendarDays,

  // Focus controls
  clockInOut: Clock,
  deepFocus: Focus,
  timerView: Timer,
  realTimeView: Clock3,

  // Community
  rooms: Users,
  friends: UsersRound,
  chat: MessageSquare,
  leaderboard: Trophy,
  groups: GraduationCap,

  // Analysis
  activity: Activity,
  analytics: BarChart2,
  streak: Flame,

  // Account
  profile: UserRound,
  settings: Settings,
  plans: Crown,
  feedback: MessageSquareText,
  admin: ShieldCheck,
  signOut: LogOut,

  // Chrome
  sidebar: PanelLeft,
  close: X,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
