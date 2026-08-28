import { motion } from 'framer-motion';
import { Circle, Calendar, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '@/store/useTaskStore';

interface TaskItemProps {
  task: Task;
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const progressPercent = (task.completedPomodoros / task.estimatedPomodoros) * 100;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.15 }}
      className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-xl p-3.5 transition-all font-sans text-white flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task)}
          className="text-white/30 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <Circle className="w-4 h-4" />
        </button>

        {/* Task Title & Badges */}
        <div className="min-w-0 flex-1 space-y-1">
          <h3
            onClick={() => onEdit(task)}
            className="text-sm font-semibold text-white hover:text-white/80 transition-colors cursor-pointer truncate"
          >
            {task.title}
          </h3>

          <div className="flex items-center gap-2 text-[11px] text-white/40">
            <span className="uppercase text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/10">
              {task.priority}
            </span>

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

      {/* Progress & Actions */}
      <div className="flex items-center gap-3 shrink-0">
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
