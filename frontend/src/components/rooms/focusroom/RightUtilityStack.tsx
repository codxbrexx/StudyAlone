import React from 'react';
import { PanelBoundary } from './PanelBoundary';
import { GroupTimerPanel } from './GroupTimerPanel';
import { MyTasksPanel } from './MyTasksPanel';
import { RoomChatPanel } from './RoomChatPanel';

interface RightUtilityStackProps {
  canControl: boolean;
  showTasks: boolean;
  showChat: boolean;
}

/**
 * The right-hand overlay stack: Timer, Tasks and Chat floating over the live scene.
 *
 * These are real interactive layers, never baked into the background — the scene keeps
 * playing behind their translucent surfaces. Each panel gets its own error boundary so a
 * crash in chat cannot take the timer down with it.
 *
 * Hidden below `lg`; at those widths the control bar opens the same panels as drawers.
 */
export const RightUtilityStack: React.FC<RightUtilityStackProps> = ({
  canControl,
  showTasks,
  showChat,
}) => {
  return (
    <div className="relative z-30 hidden lg:flex w-[340px] shrink-0 flex-col gap-4 min-h-0">
      <PanelBoundary region="The timer">
        <GroupTimerPanel canControl={canControl} />
      </PanelBoundary>

      {showTasks && (
        <PanelBoundary region="Your tasks">
          <MyTasksPanel />
        </PanelBoundary>
      )}

      {showChat && (
        <PanelBoundary region="Chat">
          <RoomChatPanel />
        </PanelBoundary>
      )}
    </div>
  );
};
