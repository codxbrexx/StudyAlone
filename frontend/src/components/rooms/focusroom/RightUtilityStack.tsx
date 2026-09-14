import React, { useState } from 'react';
import { Clock, MessageSquare, Trophy } from 'lucide-react';
import { PanelBoundary } from './PanelBoundary';
import { GroupTimerPanel } from './GroupTimerPanel';
import { MyTasksPanel } from './MyTasksPanel';
import { RoomChatPanel } from './RoomChatPanel';
import { RoomGoalWidget } from './RoomGoalWidget';
import { RoomLeaderboardPanel } from './RoomLeaderboardPanel';

interface RightUtilityStackProps {
  canControl: boolean;
  showTasks: boolean;
  showChat: boolean;
}

type UtilityTab = 'focus' | 'chat' | 'leaderboard';

/**
 * The right-hand overlay stack: Timer, Tasks, Chat, Goals, and Leaderboards.
 * Includes sleek tab switching so students can focus or track collective synergy.
 */
export const RightUtilityStack: React.FC<RightUtilityStackProps> = ({
  canControl,
  showTasks,
}) => {
  const [activeTab, setActiveTab] = useState<UtilityTab>('focus');

  return (
    <div className="relative z-30 hidden lg:flex w-[340px] shrink-0 flex-col gap-3 min-h-0">
      {/* Utility Navigation Tabs */}
      <div className="flex items-center p-1 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('focus')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-all ${
            activeTab === 'focus'
              ? 'bg-white/15 text-white shadow-sm'
              : 'text-white/60 hover:text-white/90 hover:bg-white/5'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Focus
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-all ${
            activeTab === 'chat'
              ? 'bg-white/15 text-white shadow-sm'
              : 'text-white/60 hover:text-white/90 hover:bg-white/5'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Chat
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-all ${
            activeTab === 'leaderboard'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
              : 'text-white/60 hover:text-white/90 hover:bg-white/5'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Synergy
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'focus' && (
        <div className="flex flex-col gap-3 overflow-y-auto scrollbar-hide pr-0.5">
          <PanelBoundary region="The timer">
            <GroupTimerPanel canControl={canControl} />
          </PanelBoundary>

          <PanelBoundary region="Shared Goal">
            <RoomGoalWidget canControl={canControl} />
          </PanelBoundary>

          {showTasks && (
            <PanelBoundary region="Your tasks">
              <MyTasksPanel />
            </PanelBoundary>
          )}
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="flex-1 min-h-0">
          <PanelBoundary region="Chat">
            <RoomChatPanel />
          </PanelBoundary>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="flex flex-col gap-3 overflow-y-auto scrollbar-hide pr-0.5">
          <PanelBoundary region="Shared Goal">
            <RoomGoalWidget canControl={canControl} />
          </PanelBoundary>

          <PanelBoundary region="Leaderboard">
            <RoomLeaderboardPanel />
          </PanelBoundary>
        </div>
      )}
    </div>
  );
};
