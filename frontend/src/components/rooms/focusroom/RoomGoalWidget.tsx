import React, { useState } from 'react';
import { Target, Trophy, Sparkles, Check, Edit2, X, Flame } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useRoomStore } from '@/store/useRoomStore';

interface RoomGoalWidgetProps {
  canControl: boolean;
}

export const RoomGoalWidget: React.FC<RoomGoalWidgetProps> = ({ canControl }) => {
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const updateRoomGoal = useRoomStore((s) => s.updateRoomGoal);
  const goalCelebration = useRoomStore((s) => s.goalCelebration);
  const clearGoalCelebration = useRoomStore((s) => s.clearGoalCelebration);

  const goal = activeRoom?.focusGoal || {
    targetMinutes: 120,
    currentMinutes: 0,
    title: 'Shared Room Target',
    achieved: false,
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(goal.title);
  const [editTarget, setEditTarget] = useState(goal.targetMinutes);
  const [isSaving, setIsSaving] = useState(false);

  const percentage = Math.min(
    100,
    Math.round(((goal.currentMinutes || 0) / (goal.targetMinutes || 120)) * 100)
  );

  const isAchieved = goal.achieved || goal.currentMinutes >= goal.targetMinutes;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTarget < 10) return;
    setIsSaving(true);
    try {
      await updateRoomGoal(editTarget, editTitle);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <GlassPanel
      title={goal.title || 'Room Target'}
      icon={isAchieved ? Trophy : Target}
      meta={
        isAchieved ? (
          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 rounded-full">
            <Sparkles className="w-2.5 h-2.5" /> Done
          </span>
        ) : (
          <span className="text-[10px] text-white/50">{percentage}%</span>
        )
      }
      action={
        canControl && !isEditing ? (
          <button
            type="button"
            onClick={() => {
              setEditTitle(goal.title);
              setEditTarget(goal.targetMinutes);
              setIsEditing(true);
            }}
            className="text-white/40 hover:text-white/80 p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            title="Edit Room Target"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        ) : undefined
      }
      className="relative overflow-hidden"
    >
      <div className="p-3.5 space-y-3">
        {/* Background glow when goal is achieved */}
        {isAchieved && (
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />
        )}

        {/* Goal Celebration Banner */}
        {goalCelebration && (
          <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 border border-amber-500/40 rounded-xl p-2.5 flex items-center justify-between text-amber-200 animate-fade-in shadow-lg">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0 animate-bounce" />
              <div>
                <p className="text-xs font-bold text-amber-300">Room Goal Crushed! 🎉</p>
                <p className="text-[10px] text-amber-300/80">+{goalCelebration.bonusXP} XP Synergy Bonus Awarded!</p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearGoalCelebration}
              className="text-amber-400/60 hover:text-amber-300 p-1 rounded-md transition-colors"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Edit Form */}
        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-2.5 pt-1 text-xs">
            <div>
              <label className="text-[10px] text-white/60 block mb-1">Goal Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                maxLength={80}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder-white/30 focus:outline-none focus:border-violet-500 text-xs"
                placeholder="e.g. 100-Min Study Sprint"
              />
            </div>
            <div>
              <label className="text-[10px] text-white/60 block mb-1">Target Minutes</label>
              <div className="grid grid-cols-4 gap-1.5 mb-2">
                {[30, 60, 120, 180].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setEditTarget(mins)}
                    className={`py-1 rounded text-[11px] font-medium transition-all ${
                      editTarget === mins
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-white/5 hover:bg-white/10 text-white/70'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={10}
                max={1440}
                value={editTarget}
                onChange={(e) => setEditTarget(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-violet-500 text-xs"
              />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 rounded text-[11px] text-white/60 hover:text-white hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-3 py-1 rounded text-[11px] font-semibold bg-violet-600 hover:bg-violet-500 text-white flex items-center gap-1 shadow-sm transition-colors"
              >
                <Check className="w-3 h-3" /> Save Goal
              </button>
            </div>
          </form>
        ) : (
          /* Progress View */
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white/70 font-medium flex items-center gap-1">
                <Flame className={`w-3.5 h-3.5 ${isAchieved ? 'text-amber-400' : 'text-orange-400'}`} />
                {goal.currentMinutes || 0} / {goal.targetMinutes} min
              </span>
              <span className="text-white/90 font-bold">{percentage}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden p-[1px]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isAchieved
                    ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                    : 'bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-400'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[10px] text-white/40 pt-0.5">
              <span>Room total: {activeRoom?.totalFocusMinutes || 0}m</span>
              <span>{isAchieved ? 'Milestone Complete! 🔥' : `${Math.max(0, goal.targetMinutes - (goal.currentMinutes || 0))}m left`}</span>
            </div>
          </div>
        )}
      </div>
    </GlassPanel>
  );
};
