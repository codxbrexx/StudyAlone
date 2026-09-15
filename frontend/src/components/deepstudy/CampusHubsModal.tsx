import { useEffect, useState } from 'react';
import { Globe, Laptop, Stethoscope, TrendingUp, Trophy, Clock, Target, ArrowRight, Users, type LucideIcon } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface HubUser {
  rank: number;
  userId: string;
  name: string;
  picture: string;
  xp: number;
  level: number;
  focusMinutes: number;
}

interface HubData {
  stream: string;
  collectiveMinutes: number;
  activeUsers: number;
  goalMinutes: number;
  top: HubUser[];
}

interface GlobalData {
  collectiveMinutes: number;
  activeUsers: number;
  goalMinutes: number;
}

const STREAM_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
  engineering: { label: 'Engineering', icon: Laptop },
  medical: { label: 'Medical', icon: Stethoscope },
  commerce: { label: 'Commerce', icon: TrendingUp },
  competitive: { label: 'Competitive', icon: Trophy },
  custom: { label: 'Other', icon: Globe },
};

const STREAM_KEYS = ['engineering', 'medical', 'commerce', 'competitive', 'custom'];

function fmtMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function MiniProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="relative w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mt-1.5">
      <div
        className="absolute left-0 top-0 h-full bg-white/60 rounded-full transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

interface CampusHubsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CampusHubsModal({ isOpen, onClose }: CampusHubsModalProps) {
  const navigate = useNavigate();
  const [hubs, setHubs] = useState<HubData[]>([]);
  const [global, setGlobal] = useState<GlobalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeStream, setActiveStream] = useState<string>('engineering');

  useEffect(() => {
    if (!isOpen) return;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get('/api/leaderboard/hubs', { withCredentials: true });
        if (data?.success) {
          setHubs(data.data.hubs ?? []);
          setGlobal(data.data.global ?? null);
          // Default to the most active stream
          const sorted = (data.data.hubs ?? []).slice().sort(
            (a: HubData, b: HubData) => b.collectiveMinutes - a.collectiveMinutes,
          );
          if (sorted.length > 0) setActiveStream((sorted as HubData[])[0].stream);
        }
      } catch {
        setHubs(STREAM_KEYS.map((stream) => ({
          stream,
          collectiveMinutes: 0,
          activeUsers: 0,
          goalMinutes: 8000,
          top: [],
        })));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isOpen]);

  const activeHub = hubs.find((h) => h.stream === activeStream);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Campus Study Hubs"
    >
      <div className="flex flex-col h-full overflow-hidden">
        {/* Global summary */}
        {global && (
          <div className="px-5 pt-4 pb-3 border-b border-white/[0.06] shrink-0">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-white/35 text-[10px] uppercase tracking-widest font-medium mb-0.5">
                  Global Today
                </p>
                <p className="text-white text-base font-bold tabular-nums">
                  {fmtMinutes(global.collectiveMinutes)}
                </p>
              </div>
              <div>
                <p className="text-white/35 text-[10px] uppercase tracking-widest font-medium mb-0.5">
                  Students Active
                </p>
                <p className="text-white text-base font-bold tabular-nums">
                  {global.activeUsers}
                </p>
              </div>
              <button
                onClick={() => { onClose(); navigate('/hubs'); }}
                className="ml-auto flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70 transition-colors"
              >
                Full View <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <MiniProgressBar value={global.collectiveMinutes} max={global.goalMinutes} />
          </div>
        )}

        {/* Stream selector pills */}
        <div className="flex items-center gap-1.5 px-5 py-3 overflow-x-auto border-b border-white/[0.06] shrink-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {STREAM_KEYS.map((stream) => {
            const cfg = STREAM_CONFIG[stream];
            const Icon = cfg.icon;
            const hub = hubs.find((h) => h.stream === stream);
            return (
              <button
                key={stream}
                onClick={() => setActiveStream(stream)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 shrink-0 ${
                  activeStream === stream
                    ? 'bg-white text-black border-transparent'
                    : 'bg-white/[0.04] text-white/50 border-white/10 hover:text-white/70'
                }`}
              >
                <Icon className="w-3 h-3" />
                {cfg.label}
                {hub && hub.activeUsers > 0 && (
                  <span className="text-[9px] opacity-60 tabular-nums">{hub.activeUsers}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Hub detail */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 bg-white/[0.02] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activeHub ? (
            <>
              {/* Collective goal */}
              <div className="bg-white/[0.03] border border-white/[0.07] rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white/40 text-[11px] flex items-center gap-1">
                    <Target className="w-3 h-3" /> Community Goal Today
                  </span>
                  <span className="text-white/40 text-[11px] tabular-nums">
                    {Math.min(100, Math.round((activeHub.collectiveMinutes / Math.max(1, activeHub.goalMinutes)) * 100))}%
                  </span>
                </div>
                <MiniProgressBar value={activeHub.collectiveMinutes} max={activeHub.goalMinutes} />
                <div className="flex justify-between mt-1.5">
                  <span className="text-white/30 text-[10px] tabular-nums">
                    {fmtMinutes(activeHub.collectiveMinutes)} focused
                  </span>
                  <span className="text-white/20 text-[10px] tabular-nums">
                    goal: {fmtMinutes(activeHub.goalMinutes)}
                  </span>
                </div>
              </div>

              {/* Active users stat */}
              <div className="flex items-center gap-1.5">
                <Users className="w-3 h-3 text-white/30" />
                <span className="text-white/40 text-xs">
                  {activeHub.activeUsers} student{activeHub.activeUsers !== 1 ? 's' : ''} focused today
                </span>
              </div>

              {/* Top students */}
              <div>
                <p className="text-white/30 text-[10px] uppercase tracking-widest font-medium mb-2">
                  Top Students
                </p>
                {activeHub.top.length > 0 ? (
                  <div className="space-y-2.5">
                    {activeHub.top.map((u) => (
                      <div key={u.userId ?? u.name} className="flex items-center gap-2.5">
                        <span className="text-white/25 text-[11px] w-4 text-right tabular-nums shrink-0">
                          {u.rank}
                        </span>
                        <img
                          src={u.picture || 'https://github.com/shadcn.png'}
                          alt={u.name}
                          className="w-6 h-6 rounded-full object-cover border border-white/10 shrink-0"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://github.com/shadcn.png'; }}
                        />
                        <span className="text-white/70 text-xs font-medium flex-1 truncate">
                          {u.name}
                        </span>
                        <span className="text-white/30 text-[11px] tabular-nums flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" /> {fmtMinutes(u.focusMinutes)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/20 text-xs py-3 text-center">
                    No sessions today yet — be first in your stream!
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">No data available</p>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
