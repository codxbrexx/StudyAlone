import { motion } from 'framer-motion';
import { Pencil, Plus, Timer } from 'lucide-react';

interface TaskFormState {
  title: string;
  estimatedPomodoros: number;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  category: string;
}

interface TaskFormProps {
  isAdding: boolean;
  taskForm: TaskFormState;
  setTaskForm: (form: TaskFormState) => void;
  editingTaskId: string | null;
  handleSubmit: () => void;
  categories: string[];
  onCancel: () => void;
}

export function TaskForm({
  isAdding,
  taskForm,
  setTaskForm,
  editingTaskId,
  handleSubmit,
  categories,
  onCancel,
}: TaskFormProps) {
  if (!isAdding) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden font-sans text-white my-3"
    >
      <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
          {editingTaskId ? (
            <Pencil className="w-4 h-4 text-white/70" />
          ) : (
            <Plus className="w-4 h-4 text-white/70" />
          )}
          <h3 className="text-sm font-bold text-white">
            {editingTaskId ? 'Edit Task' : 'New Task'}
          </h3>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-white/60">Task Title</label>
            <input
              type="text"
              placeholder="e.g., Complete System Architecture Review"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-xs font-medium text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/60">Category</label>
              <select
                value={taskForm.category}
                onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                className="w-full bg-[#0c0c0e] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#0c0c0e]">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/60">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => {
                  const v = e.target.value as 'low' | 'medium' | 'high';
                  const defaults = { low: 2, medium: 3, high: 4 };
                  setTaskForm({
                    ...taskForm,
                    priority: v,
                    estimatedPomodoros: defaults[v],
                  });
                }}
                className="w-full bg-[#0c0c0e] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none cursor-pointer"
              >
                <option value="high" className="bg-[#0c0c0e]">High</option>
                <option value="medium" className="bg-[#0c0c0e]">Medium</option>
                <option value="low" className="bg-[#0c0c0e]">Low</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/60">Sessions</label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={taskForm.estimatedPomodoros}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      estimatedPomodoros: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full bg-white/[0.04] border border-white/10 rounded-lg pl-3 pr-7 py-1.5 text-xs font-medium text-white focus:outline-none"
                />
                <Timer className="w-3.5 h-3.5 text-white/40 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/60">Due Date</label>
              <input
                type="date"
                value={taskForm.deadline}
                onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                className="w-full bg-[#0c0c0e] border border-white/10 rounded-lg px-2 py-1 text-xs font-medium text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end items-center gap-2 pt-2 border-t border-white/10">
            <button
              onClick={onCancel}
              className="bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 font-medium px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="bg-white hover:bg-white/90 text-black font-semibold px-4 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
            >
              {editingTaskId ? 'Save' : 'Add Task'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
