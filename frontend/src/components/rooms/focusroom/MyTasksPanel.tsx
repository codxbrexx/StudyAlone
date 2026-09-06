import React, { useEffect, useMemo, useState } from 'react';
import { ListTodo, Plus, Check, Target, MoreHorizontal, Share2, EyeOff } from 'lucide-react';
import { GlassPanel, PanelHeaderButton } from './GlassPanel';
import { useTaskStore } from '@/store/useTaskStore';
import { useRoomStore } from '@/store/useRoomStore';

/**
 * The room's personal task panel (FOCUSROOM_JOIN_UI.md §15).
 *
 * These are the user's own tasks and they stay private by default — the spec is explicit
 * that "other participants must not automatically see them". Nothing here is broadcast
 * unless the user explicitly shares their current task (§16), and even then only that one
 * task's title leaves the client.
 *
 * Reuses StudyAlone's existing task model rather than introducing a room-specific one, per
 * FOCUSROOM_IMPLEMENTATION.md §Tasks.
 */
export const MyTasksPanel: React.FC = () => {
  const tasks = useTaskStore((s) => s.tasks);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);

  const shareCurrentTask = useRoomStore((s) => s.shareCurrentTask);

  const [draft, setDraft] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [isShared, setIsShared] = useState(false);

  const safeTasks = Array.isArray(tasks) ? tasks : [];

  useEffect(() => {
    if (safeTasks.length === 0) fetchTasks();
  }, [fetchTasks, safeTasks.length]);

  const doneCount = useMemo(() => safeTasks.filter((t) => t.isCompleted).length, [safeTasks]);
  const currentTask = useMemo(
    () => safeTasks.find((t) => t._id === currentTaskId) ?? null,
    [safeTasks, currentTaskId]
  );

  /** Keeps the room's view of the shared task in step with local edits. */
  const syncShare = (shared: boolean, title: string | null) => {
    setIsShared(shared);
    shareCurrentTask(shared ? title : null);
  };

  const handleSetCurrent = (taskId: string, title: string) => {
    const next = currentTaskId === taskId ? null : taskId;
    setCurrentTaskId(next);
    if (isShared) syncShare(next !== null, next ? title : null);
  };

  const handleToggleComplete = (taskId: string, isCompleted: boolean) => {
    updateTask(taskId, { isCompleted: !isCompleted });
    // A completed task is no longer what you're working on.
    if (!isCompleted && currentTaskId === taskId) {
      setCurrentTaskId(null);
      if (isShared) syncShare(false, null);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title || isAdding) return;

    setIsAdding(true);
    try {
      await addTask({ title, priority: 'medium', estimatedPomodoros: 1 });
      setDraft('');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <GlassPanel
      title="My tasks"
      icon={ListTodo}
      meta={safeTasks.length > 0 ? `${doneCount}/${safeTasks.length}` : undefined}
      action={<PanelHeaderButton icon={MoreHorizontal} label="Task options" />}
      // Capped so a long list cannot squeeze chat out of the stack.
      className="shrink-0 max-h-[34vh]"
      // The list scrolls; the share row and add-task input stay pinned.
      bodyClassName="overflow-hidden flex flex-col"
    >
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2">
        {safeTasks.length === 0 ? (
          <p className="text-[12px] text-(--fr-text-muted) text-center py-6 px-2">
            No tasks in this session.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {safeTasks.map((task) => {
              const isCurrent = task._id === currentTaskId;
              return (
                <li key={task._id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task._id, task.isCompleted)}
                    aria-pressed={task.isCompleted}
                    aria-label={`${task.isCompleted ? 'Reopen' : 'Complete'} ${task.title}`}
                    className="flex-1 min-w-0 flex items-center gap-2.5 px-2 py-2 rounded-(--fr-radius-sm) text-left hover:bg-white/5 transition-colors duration-(--fr-hover) cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 shrink-0 rounded-[5px] border flex items-center justify-center transition-colors duration-(--fr-hover) ${
                        task.isCompleted
                          ? 'bg-(--fr-success) border-(--fr-success)'
                          : 'border-(--fr-border-hover)'
                      }`}
                    >
                      {task.isCompleted && (
                        <Check className="w-3 h-3 text-[#07090c] stroke-3" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={`text-[13px] truncate ${
                        task.isCompleted
                          ? 'text-(--fr-text-muted) line-through'
                          : 'text-(--fr-text)'
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>

                  {/* The current task carries a small focus marker (§Tasks body). */}
                  {!task.isCompleted && (
                    <button
                      type="button"
                      onClick={() => handleSetCurrent(task._id, task.title)}
                      aria-pressed={isCurrent}
                      title={isCurrent ? 'Clear current task' : 'Set as current task'}
                      aria-label={isCurrent ? 'Clear current task' : `Set ${task.title} as current task`}
                      className={`w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-[8px] transition-all duration-(--fr-hover) cursor-pointer ${
                        isCurrent
                          ? 'text-(--fr-accent)'
                          : 'text-(--fr-text-muted) opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-(--fr-text)'
                      }`}
                    >
                      <Target className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/*
       * Explicit opt-in sharing (§16). Only rendered once a current task exists, so it can
       * never imply that private tasks are already visible to the room.
       */}
      {currentTask && (
        <button
          type="button"
          onClick={() => syncShare(!isShared, currentTask.title)}
          aria-pressed={isShared}
          className="mx-3 mb-2 px-2.5 py-2 flex items-center gap-2 rounded-(--fr-radius-sm) border border-(--fr-border) hover:border-(--fr-border-hover) transition-colors duration-(--fr-hover) cursor-pointer text-left"
        >
          {isShared ? (
            <Share2 className="w-3.5 h-3.5 shrink-0 text-(--fr-accent)" aria-hidden="true" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 shrink-0 text-(--fr-text-muted)" aria-hidden="true" />
          )}
          <span className="text-[11px] font-medium truncate text-(--fr-text-secondary)">
            {isShared ? 'Shared with the room' : 'Share current task'}
          </span>
        </button>
      )}

      <form onSubmit={handleAdd} className="px-3 pb-3 shrink-0">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-(--fr-radius-sm) bg-white/5 border border-(--fr-border) focus-within:border-(--fr-border-hover) transition-colors duration-(--fr-hover)">
          <Plus className="w-3.5 h-3.5 shrink-0 text-(--fr-text-muted)" aria-hidden="true" />
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add new task"
            aria-label="Add a new task"
            maxLength={140}
            className="flex-1 min-w-0 bg-transparent text-[13px] text-(--fr-text) placeholder:text-(--fr-text-muted) focus:outline-none"
          />
        </div>
      </form>
    </GlassPanel>
  );
};
