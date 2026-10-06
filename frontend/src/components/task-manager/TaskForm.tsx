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
      transition={{ duration: 0.2 }}
      className="overflow-hidden font-sans text-white my-3"
    >
      <div className="bg-[#282829] border border-[#343435] rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#343435] pb-3">
          <div className="flex items-center gap-2">
            {editingTaskId ? (
              <Pencil className="w-4 h-4 text-purple-400" />
            ) : (
              <Plus className="w-4 h-4 text-purple-400" />
            )}
            <h3 className="text-sm font-bold text-white">
              {editingTaskId ? 'Edit Task Details' : 'Create New Task'}
            </h3>
          </div>
          <span className="text-[11px] text-white/40">Press Enter to save</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-4"
        >
          {/* Task Title */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
              Task Title
            </label>
            <input
              type="text"
              placeholder="What are you studying or working on?"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full bg-[#1e1e1f] border border-[#343435] focus:border-purple-500/50 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white placeholder:text-white/30 focus:outline-none transition-colors"
              autoFocus
            />
          </div>

          {/* Category Chips */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
              Category
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {categories.map((c) => {
                const isCatSelected = taskForm.category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTaskForm({ ...taskForm, category: c })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isCatSelected
                        ? 'bg-white text-black shadow-sm font-bold'
                        : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Priority Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1 bg-[#1e1e1f] p-1 rounded-xl border border-[#343435]">
                {(['low', 'medium', 'high'] as const).map((p) => {
                  const isPriSelected = taskForm.priority === p;
                  const colorMap = {
                    high: isPriSelected ? 'bg-rose-500 text-white shadow-md' : 'text-rose-300 hover:bg-white/5',
                    medium: isPriSelected ? 'bg-amber-500 text-black font-bold shadow-md' : 'text-amber-300 hover:bg-white/5',
                    low: isPriSelected ? 'bg-slate-500 text-white shadow-md' : 'text-slate-300 hover:bg-white/5',
                  };
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        const defaults = { low: 2, medium: 3, high: 4 };
                        setTaskForm({
                          ...taskForm,
                          priority: p,
                          estimatedPomodoros: defaults[p],
                        });
                      }}
                      className={`py-1 text-center rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${colorMap[p]}`}
                    >
                      {p === 'medium' ? 'Med' : p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estimated Pomodoro Sessions */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
                Sessions (Pomodoros)
              </label>
              <div className="flex items-center gap-2 bg-[#1e1e1f] border border-[#343435] rounded-xl px-3 py-1">
                <button
                  type="button"
                  onClick={() =>
                    setTaskForm({
                      ...taskForm,
                      estimatedPomodoros: Math.max(1, taskForm.estimatedPomodoros - 1),
                    })
                  }
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  -
                </button>
                <div className="flex-1 text-center font-mono text-xs font-bold text-white flex items-center justify-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-purple-400" />
                  <span>{taskForm.estimatedPomodoros}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTaskForm({
                      ...taskForm,
                      estimatedPomodoros: Math.min(20, taskForm.estimatedPomodoros + 1),
                    })
                  }
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
                Due Date
              </label>
              <input
                type="date"
                value={taskForm.deadline}
                onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                className="w-full bg-[#1e1e1f] border border-[#343435] rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-white/20 cursor-pointer"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end items-center gap-2 pt-3 border-t border-[#343435]">
            <button
              type="button"
              onClick={onCancel}
              className="bg-[#1e1e1f] border border-[#343435] text-white/70 hover:text-white hover:bg-white/10 font-medium px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-white hover:bg-neutral-200 text-black font-bold px-5 py-2 rounded-xl text-xs transition-colors cursor-pointer shadow-md"
            >
              {editingTaskId ? 'Save Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
