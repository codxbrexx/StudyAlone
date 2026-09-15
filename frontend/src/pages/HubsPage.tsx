import { useEffect, useState } from 'react';
import { Globe, Laptop, Stethoscope, TrendingUp, Trophy, Users, Clock, Target, ArrowRight, type LucideIcon } from 'lucide-react';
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
  stream: string;
  collectiveMinutes: number;
  activeUsers: number;
  goalMinutes: number;
}

const STREAM_CONFIG: Record<string, { label: string; icon: LucideIcon; description: string }> = {
  engineering: {
    label: 'Engineering',
    icon: Laptop,
    description: 'CS, ECE, Mechanical & all engineering branches',
  },
  medical: {
    label: 'Medical',
    icon: Stethoscope,
    description: 'MBBS, NEET, Pharmacy & healthcare studies',
  },
  commerce: {
    label: 'Commerce',
    icon: TrendingUp,
    description: 'CA, Finance, Economics & business management',
  },
  competitive: {
    label: 'Competitive',
    icon: Trophy,
    description: 'UPSC, SSC, Banking & competitive exams',
  },
  custom: {
    label: 'Other',
    icon: Globe,
    description: 'All other study streams',
  },
};

const STREAM_KEYS = ['engineering', 'medical', 'commerce', 'competitive', 'custom'];

function fmtMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="relative w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
      <div
        className="absolute left-0 top-0 h-full bg-white/70 rounded-full transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function HubCard({ hub }: { hub: HubData }) {
  const navigate = useNavigate();
  const cfg = STREAM_CONFIG[hub.stream] ?? STREAM_CONFIG.custom;
  const Icon = cfg.icon;
  const pct = Math.min(100, Math.round((hub.collectiveMinutes / Math.max(1, hub.goalMinutes)) * 100));

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/10 shrink-0">
            <Icon className="w-[18px] h-[18px] text-white/80" />
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm leading-none mb-0.5">{cfg.label}</h3>
            <p className="text-white/40 text-[11px]">{cfg.description}</p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/leaderboard?stream=${hub.stream}`)}
          className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70 transition-colors shrink-0 mt-0.5"
          title="View stream leaderboard"
        >
          View <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Collective goal bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-white/50 text-[11px] flex items-center gap-1">
            <Target className="w-3 h-3" /> Community Goal Today
          </span>
          <span className="text-white/50 text-[11px] tabular-nums">{pct}%</span>
        </div>
        <ProgressBar value={hub.collectiveMinutes} max={hub.goalMinutes} />
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-white/30 text-[11px] tabular-nums">
            {fmtMinutes(hub.collectiveMinutes)} focused
          </span>
          <span className="text-white/20 text-[11px] tabular-nums">
            goal: {fmtMinutes(hub.goalMinutes)}
          </span>
        </div>
      </div>

      {/* Active users stat */}
      <div className="flex items-center gap-1.5 mb-4">
        <Users className="w-3 h-3 text-white/30" />
        <span className="text-white/40 text-[11px]">
          {hub.activeUsers} student{hub.activeUsers !== 1 ? 's' : ''} focused today
        </span>
      </div>

      {/* Top 5 students */}
      {hub.top.length > 0 ? (
        <div className="space-y-2">
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-medium mb-2">
            Top Students
          </p>
          {hub.top.map((u) => (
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
              <span className="text-white/70 text-xs font-medium flex-1 truncate">{u.name}</span>
              <span className="text-white/30 text-[11px] tabular-nums flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3" /> {fmtMinutes(u.focusMinutes)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-white/20 text-xs text-center py-3">
          No sessions logged today yet. Be the first!
        </p>
      )}
    </div>
  );
}

export function HubsPage() {
  const [hubs, setHubs] = useState<HubData[]>([]);
  const [global, setGlobal] = useState<GlobalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStream, setActiveStream] = useState<string | 'all'>('all');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get('/api/leaderboard/hubs', { withCredentials: true });
        if (data?.success) {
          setHubs(data.data.hubs ?? []);
          setGlobal(data.data.global ?? null);
        }
      } catch {
        // Graceful fallback: show empty hubs
        setHubs(STREAM_KEYS.map((stream) => ({
          stream,
          collectiveMinutes: 0,
          activeUsers: 0,
          goalMinutes: STREAM_CONFIG[stream] ? 8000 : 5000,
          top: [],
        })));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const displayHubs = activeStream === 'all'
    ? hubs
    : hubs.filter((h: HubData) => h.stream === activeStream);

  const globalPct = global
    ? Math.min(100, Math.round((global.collectiveMinutes / Math.max(1, global.goalMinutes)) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-white px-4 sm:px-8 py-8 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Campus Study Hubs</h1>
        <p className="text-white/40 text-sm">
          Real-time collective focus across academic streams
        </p>
      </div>

      {/* Global stats bar */}
      {global && (
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 mb-6">
          <div className="flex flex-wrap items-center gap-6 mb-3">
            <div>
              <p className="text-white/40 text-[11px] uppercase tracking-widest font-medium mb-0.5">
                Global Today
              </p>
              <p className="text-white text-xl font-bold tabular-nums">
                {fmtMinutes(global.collectiveMinutes)}
              </p>
            </div>
            <div>
              <p className="text-white/40 text-[11px] uppercase tracking-widest font-medium mb-0.5">
                Active Students
              </p>
              <p className="text-white text-xl font-bold tabular-nums">{global.activeUsers}</p>
            </div>
            <div>
              <p className="text-white/40 text-[11px] uppercase tracking-widest font-medium mb-0.5">
                Goal Progress
              </p>
              <p className="text-white text-xl font-bold tabular-nums">{globalPct}%</p>
            </div>
          </div>
          <ProgressBar value={global.collectiveMinutes} max={global.goalMinutes} />
        </div>
      )}

      {/* Stream filter pills */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <button
          onClick={() => setActiveStream('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 ${
            activeStream === 'all'
              ? 'bg-white text-black border-transparent'
              : 'bg-white/[0.04] text-white/50 border-white/10 hover:text-white/70'
          }`}
        >
          All Hubs
        </button>
        {STREAM_KEYS.map((stream) => {
          const cfg = STREAM_CONFIG[stream];
          const Icon = cfg.icon;
          return (
            <button
              key={stream}
              onClick={() => setActiveStream(stream)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 ${
                activeStream === stream
                  ? 'bg-white text-black border-transparent'
                  : 'bg-white/[0.04] text-white/50 border-white/10 hover:text-white/70'
              }`}
            >
              <Icon className="w-3 h-3" />
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Hub grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-52 bg-white/[0.02] border border-white/[0.06] rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayHubs.map((hub: HubData) => (
            <HubCard key={hub.stream} hub={hub} />
          ))}
        </div>
      )}
    </div>
  );
}
