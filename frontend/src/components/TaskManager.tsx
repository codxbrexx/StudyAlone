import { useState } from 'react';
import { Trash2, CheckCircle2, ListTodo, Plus, X, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore, type Task } from '@/store/useTaskStore';
import { useTimerStore } from '@/store/useTimerStore';

// Sub-components
import { TaskStats } from './task-manager/TaskStats';
import { TaskFilters } from './task-manager/TaskFilters';
import { TaskForm } from './task-manager/TaskForm';
import { TaskItem } from './task-manager/TaskItem';

const CATEGORIES = ['Work', 'Study', 'Personal', 'Health', 'Coding', 'Creative'];

export function TaskManager() {
  const { tasks, addTask, updateTask, deleteTask } = useTaskStore();
  const { activeTaskTitle, setActiveTaskTitle } = useTimerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCompleted, setShowCompleted] = useState<boolean>(true);

  const [taskForm, setTaskForm] = useState({
    title: '',
    estimatedPomodoros: 1,
    priority: 'medium' as 'high' | 'medium' | 'low',
    deadline: new Date().toISOString().split('T')[0],
    category: 'Work',
  });

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const completedTasks = safeTasks.filter((t) => t.isCompleted);
  const activeTasks = safeTasks.filter((t) => !t.isCompleted);

  const filteredActiveTasks = activeTasks.filter((t) => {
    const matchesPriority = filter === 'all' || t.priority === filter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesPriority && matchesCategory && matchesSearch;
  });

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedTasks = [...filteredActiveTasks].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  // Stats Logic
  const totalPomodoros = safeTasks.reduce((acc, t) => acc + t.estimatedPomodoros, 0);
  const finishedPomodoros = safeTasks.reduce((acc, t) => acc + t.completedPomodoros, 0);
  const progress = totalPomodoros > 0 ? (finishedPomodoros / totalPomodoros) * 100 : 0;

  const resetForm = () => {
    setTaskForm({
      title: '',
      estimatedPomodoros: 1,
      priority: 'medium',
      deadline: new Date().toISOString().split('T')[0],
      category: 'Work',
    });
    setEditingTaskId(null);
    setIsAdding(false);
  };

  const handleEditClick = (task: Task) => {
    setTaskForm({
      title: task.title,
      estimatedPomodoros: task.estimatedPomodoros,
      priority: task.priority,
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      category: task.category || 'Work',
    });
    setEditingTaskId(task._id);
    setIsAdding(true);
  };

  const handleSubmit = () => {
    try {
      if (!taskForm.title.trim()) {
        toast.error('Please enter a task title');
        return;
      }

      const taskData = {
        title: taskForm.title,
        estimatedPomodoros: taskForm.estimatedPomodoros,
        priority: taskForm.priority,
        deadline: taskForm.deadline || undefined,
        category: taskForm.category,
      };

      if (editingTaskId) {
        updateTask(editingTaskId, taskData);
        toast.success('Task updated');
      } else {
        addTask({
          ...taskData,
        });
        toast.success('Task added (+25 XP)');
      }
      resetForm();
    } catch (error) {
      console.error(error);
      toast.error('Something went wrong');
    }
  };

  const handleToggleComplete = (task: Task) => {
    updateTask(task._id, { isCompleted: !task.isCompleted });
    if (!task.isCompleted) toast.success('Task completed (+50 XP)');
  };

  const toggleAdd = () => {
    if (isAdding) resetForm();
    else setIsAdding(true);
  };

  const handlePriorityChange = (id: string, newPriority: 'high' | 'medium' | 'low') => {
    updateTask(id, { priority: newPriority });
  };

  const handleSelectTask = (task: Task) => {
    setActiveTaskTitle(task.title);
    toast.success(`Active focus task set to "${task.title}"`);
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-start max-w-3xl mx-auto p-4 sm:p-6 pt-6 sm:pt-10 pb-24 font-sans text-white">
      {/* Unified Main Card Container */}
      <div className="w-full bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
              <ListTodo className="w-3.5 h-3.5" />
              <span>Task & Study Queue</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Task Management
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 font-medium max-w-xl">
              Organize assignments, prioritize high-impact study sessions, and track estimated Pomodoros.
            </p>
          </div>

          <button
            onClick={toggleAdd}
            className="px-4 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-100 font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isAdding ? 'Close Form' : 'New Task'}</span>
          </button>
        </div>

        {/* Main Capsule Tab Switcher matching the reference scene image */}
        <div className="flex justify-center">
          <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10 shadow-inner">
            <button
              type="button"
              onClick={() => {
                setShowCompleted(true);
                setFilter('all');
              }}
              className="flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer bg-white text-black shadow-md"
            >
              <ListTodo className="w-4 h-4" />
              <span>All Tasks ({safeTasks.length})</span>
            </button>
          </div>
        </div>

        {/* Sub Tabs with underline indicator matching the image */}
        <div className="flex justify-center border-b border-white/10 pb-3 gap-6 sm:gap-12 text-xs font-semibold overflow-x-auto scrollbar-none">
          {(['all', 'high', 'medium', 'low'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setFilter(p)}
              className={`capitalize transition-colors pb-1 border-b-2 -mb-[13px] whitespace-nowrap cursor-pointer ${
                filter === p
                  ? 'border-white text-white font-bold'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              {p === 'all' ? 'All Priorities' : `${p} Priority`}
            </button>
          ))}
        </div>

        {/* Stats Section */}
        <TaskStats
          activeCount={activeTasks.length}
          completedCount={completedTasks.length}
          progress={progress}
          finishedPomodoros={finishedPomodoros}
          totalPomodoros={totalPomodoros}
        />

        {/* Filters & Actions Bar */}
        <TaskFilters
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          filter={filter}
          setFilter={setFilter}
          isAdding={isAdding}
          onToggleAdd={toggleAdd}
          categories={CATEGORIES}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Add / Edit Task Form */}
        <AnimatePresence>
          {isAdding && (
            <TaskForm
              isAdding={isAdding}
              taskForm={taskForm}
              setTaskForm={setTaskForm}
              editingTaskId={editingTaskId}
              handleSubmit={handleSubmit}
              categories={CATEGORIES}
              onCancel={() => {
                setIsAdding(false);
                resetForm();
              }}
            />
          )}
        </AnimatePresence>

        {/* Active Tasks List */}
        <div className="space-y-2 pt-1">
          <AnimatePresence mode="popLayout">
            {sortedTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-10 bg-white/[0.02] border border-white/10 rounded-2xl p-6 space-y-3"
              >
                <ListTodo className="w-10 h-10 mx-auto text-white/20" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white/80">
                    {searchQuery ? 'No matching tasks found' : 'No active tasks'}
                  </p>
                  <p className="text-xs text-white/40">
                    {searchQuery
                      ? `Try clearing your search query "${searchQuery}" or filters.`
                      : "Click 'New Task' above to add your first study item."}
                  </p>
                </div>
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilter('all');
                      setCategoryFilter('all');
                    }}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Reset all filters
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-2">
                {sortedTasks.map((task) => (
                  <TaskItem
                    key={task._id}
                    task={task}
                    isSelected={activeTaskTitle === task.title}
                    onToggle={handleToggleComplete}
                    onEdit={handleEditClick}
                    onDelete={deleteTask}
                    onSelectTask={handleSelectTask}
                    onPriorityChange={handlePriorityChange}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Completed Tasks Section */}
        {completedTasks.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowCompleted(!showCompleted)}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-white/50 hover:text-white uppercase tracking-wider transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showCompleted ? '' : '-rotate-90'
                  }`}
                />
                <span>Completed ({completedTasks.length})</span>
              </button>

              <button
                onClick={() => {
                  completedTasks.forEach((t) => deleteTask(t._id));
                  toast.success('Cleared completed tasks');
                }}
                className="text-[11px] text-white/40 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear all completed tasks"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            {showCompleted && (
              <div className="space-y-1.5">
                <AnimatePresence>
                  {completedTasks.map((task) => (
                    <motion.div
                      key={task._id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.65 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 font-sans text-xs text-white/70 hover:opacity-100 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <button
                          onClick={() => handleToggleComplete(task)}
                          className="text-white/50 hover:text-white transition-colors cursor-pointer shrink-0"
                          title="Mark as active"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </button>
                        <span className="line-through text-white/40 truncate">{task.title}</span>
                        {task.category && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/40 border border-white/10 shrink-0">
                            {task.category}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => deleteTask(task._id)}
                        className="p-1 text-white/30 hover:text-red-400 transition-colors cursor-pointer shrink-0 ml-2"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
