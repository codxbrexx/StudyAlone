import { motion } from 'framer-motion';
import { Circle, Calendar, Pencil, Trash2, Target, CheckCircle2 } from 'lucide-react';
import type { Task } from '@/store/useTaskStore';

interface TaskItemProps {
  task: Task;
  isSelected?: boolean;
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
  onSelectTask?: (t: Task) => void;
  onPriorityChange?: (id: string, priority: 'high' | 'medium' | 'low') => void;
}

export function TaskItem({
  task,
  isSelected = false,
  onToggle,
  onEdit,
  onDelete,
  onSelectTask,
  onPriorityChange,
}: TaskItemProps) {
  const progressPercent = (task.completedPomodoros / task.estimatedPomodoros) * 100;

  const cyclePriority = (current: 'high' | 'medium' | 'low'): 'high' | 'medium' | 'low' => {
    if (current === 'low') return 'medium';
    if (current === 'medium') return 'high';
    return 'low';
  };

  const priorityColors = {
    high: 'bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30',
    medium: 'bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30',
    low: 'bg-slate-500/20 text-slate-300 border-slate-500/30 hover:bg-slate-500/30',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.15 }}
      className={`group border rounded-xl p-3.5 transition-all font-sans text-white flex items-center justify-between gap-3 select-none ${
        isSelected
          ? 'bg-white/[0.08] border-white/40 ring-1 ring-white/30 shadow-lg'
          : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task)}
          className="text-white/30 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          {task.isCompleted ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <Circle className="w-4 h-4" />
          )}
        </button>

        {/* Task Title & Badges */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3
              onClick={() => onEdit(task)}
              className="text-sm font-semibold text-white hover:text-white/80 transition-colors cursor-pointer truncate"
            >
              {task.title}
            </h3>

            {isSelected && (
              <span className="px-2 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-extrabold shadow-sm shrink-0 flex items-center gap-1">
                <Target className="w-3 h-3 text-slate-900" />
                Active Focus
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-white/40">
            {/* Interactive Priority Badge */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onPriorityChange) {
                  onPriorityChange(task._id, cyclePriority(task.priority));
                }
              }}
              className={`uppercase text-[9px] font-bold tracking-wider px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                priorityColors[task.priority]
              }`}
              title="Click to change priority"
            >
              {task.priority}
            </button>

            {task.category && (
              <span className="px-1.5 py-0.5 rounded bg-white/5 text-white/60 border border-white/10 text-[10px]">
                {task.category}
              </span>
            )}

            {task.deadline && (
              <div className="flex items-center gap-1 text-white/40">
                <Calendar className="w-3 h-3" />
                <span>
                  {new Date(task.deadline).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress, Select Focus Button & Actions */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Select Focus Action Button */}
        {onSelectTask && !task.isCompleted && (
          <button
            onClick={() => onSelectTask(task)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isSelected
                ? 'bg-white text-slate-900 font-bold shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/10'
            }`}
          >
            {isSelected ? 'Focusing' : 'Select'}
          </button>
        )}

        <div className="hidden sm:flex items-center gap-1.5 text-white/40 font-mono text-[11px]">
          <div className="w-14 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            />
          </div>
          <span>
            {task.completedPomodoros}/{task.estimatedPomodoros}
          </span>
        </div>

        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task._id);
            }}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
