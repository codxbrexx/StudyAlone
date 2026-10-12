import { useState } from 'react';
import { Plus, CheckCircle2, Circle, ChevronRight, Flag, ListTodo } from 'lucide-react';
import { useTaskStore, type Task } from '@/store/useTaskStore';
import { Link } from 'react-router-dom';

const PRIORITY_COLORS: Record<string, string> = {
  high: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  low: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
};

export const TasksCard = () => {
  const { tasks, updateTask, addTask } = useTaskStore();
  const [showInput, setShowInput] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [adding, setAdding] = useState(false);

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const todayTasks = safeTasks.slice(0, 20);

  const toggle = async (task: Task) => {
    await updateTask(task._id, { isCompleted: !task.isCompleted });
  };

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      await addTask({
        title: newTitle.trim(),
        priority: 'medium',
        estimatedPomodoros: 1,
        category: 'General',
      });
      setNewTitle('');
      setShowInput(false);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="bg-[#161618] border border-white/[0.08] rounded-2xl p-5 shadow-xl space-y-4 font-sans text-white backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <h3 className="font-bold text-sm text-white flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <ListTodo className="w-3.5 h-3.5" />
          </div>
          To-Do List
        </h3>
        <button
          id="tasks-add-btn"
          onClick={() => setShowInput((v) => !v)}
          className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {showInput ? 'Cancel' : 'Add To-Do'}
        </button>
      </div>

      {showInput && (
        <div className="flex gap-2">
          <input
            id="tasks-new-input"
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') setShowInput(false);
            }}
            placeholder="Quick to-do title..."
            className="flex-1 text-xs rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500/60 transition-colors"
          />
          <button
            id="tasks-save-btn"
            disabled={adding || !newTitle.trim()}
            onClick={handleAdd}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Save
          </button>
        </div>
      )}

      <div className="space-y-1.5 max-h-[180px] overflow-y-auto scrollbar-none">
        {todayTasks.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-4">No to-dos yet. Add one!</p>
        )}
        {todayTasks.map((task) => (
          <div
            key={task._id}
            className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer border border-transparent hover:border-white/5"
            onClick={() => toggle(task)}
          >
            <div className="mt-0.5 shrink-0">
              {task.isCompleted ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Circle className="w-4 h-4 text-slate-600 group-hover:text-slate-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={`text-xs font-semibold leading-tight truncate ${
                  task.isCompleted ? 'line-through text-slate-500' : 'text-slate-200'
                }`}
              >
                {task.title}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-slate-500 font-mono">
                  {task.estimatedPomodoros} session{task.estimatedPomodoros !== 1 ? 's' : ''}
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded border capitalize ${
                    PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium
                  }`}
                >
                  <Flag className="w-2.5 h-2.5 inline mr-0.5" />
                  {task.priority}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {safeTasks.length > 0 && (
        <Link
          to="/todo"
          className="flex items-center justify-between text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors pt-2 border-t border-white/[0.08]"
        >
          <span>View All To-Dos</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
};
