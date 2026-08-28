import { Users, Crown, Flame, Mic, MicOff, Sparkles, CheckCircle2 } from 'lucide-react';
import type { Participant } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

interface ParticipantListProps {
  participants: Participant[];
  hostId?: string;
}

export function ParticipantList({ participants, hostId }: ParticipantListProps) {
  const { user } = useAuth();

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4 text-slate-900 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">Active Co-Workers</h2>
            <p className="text-[11px] text-slate-500 font-medium">Studying in sync with you</p>
          </div>
        </div>
        <span className="bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold px-2.5 py-1 rounded-full">
          {participants.length} Joined
        </span>
      </div>

      {/* Participant Items Grid / List */}
      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {participants.length === 0 ? (
          <div className="py-8 text-center text-slate-400 space-y-1">
            <Users className="w-8 h-8 mx-auto opacity-40" />
            <p className="text-xs font-medium">No other co-workers joined yet</p>
          </div>
        ) : (
          participants.map((p, idx) => {
            const pId = p.user?._id || (p.user as any);
            const isRoomHost = pId === hostId;
            const isMe = pId === user?._id;
            const status = p.status || 'focusing';

            return (
              <div
                key={p.user?._id || idx}
                className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                  isMe
                    ? 'border-slate-300 bg-slate-50 shadow-xs'
                    : isRoomHost
                    ? 'border-amber-200/90 bg-amber-50/30'
                    : 'border-slate-200/80 bg-white hover:bg-slate-50/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <img
                      src={p.user?.picture || 'https://github.com/shadcn.png'}
                      alt={p.user?.name || 'User'}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200/80 shadow-2xs"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-900 text-xs truncate max-w-[120px]">
                        {p.user?.name || 'Anonymous Scholar'}
                      </span>

                      {isRoomHost && (
                        <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.2 rounded-md inline-flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5 text-amber-600 fill-amber-600" />
                          HOST
                        </span>
                      )}

                      {isMe && (
                        <span className="bg-slate-200 text-slate-700 text-[9px] font-bold px-1.5 py-0.2 rounded-md">
                          YOU
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium mt-0.5">
                      <span className="flex items-center gap-0.5 text-slate-600 font-semibold">
                        <Flame className="w-3 h-3 text-slate-500" />
                        Focusing
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        {p.isMuted ? (
                          <MicOff className="w-2.5 h-2.5 text-slate-400" />
                        ) : (
                          <Mic className="w-2.5 h-2.5 text-slate-600" />
                        )}
                        {p.isMuted ? 'Muted' : 'Mic Ready'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Status Badge */}
                <div className="shrink-0">
                  {status === 'focusing' ? (
                    <span className="border border-slate-200 text-slate-700 bg-slate-100 text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-slate-500" />
                      In Deep Work
                    </span>
                  ) : (
                    <span className="border border-slate-200 text-slate-600 bg-slate-50 text-[10px] font-semibold px-2.5 py-1 rounded-full">
                      Ready
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

