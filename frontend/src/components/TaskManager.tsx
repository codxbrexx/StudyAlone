import { useState } from 'react';
import { Trash2, CheckCircle2, ListTodo } from 'lucide-react';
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
    return matchesPriority && matchesCategory;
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
    <div className="w-full space-y-4 font-sans text-white">
      {/* Top Stats Cards */}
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
      />

      {/* Add / Edit Task Form */}
      <AnimatePresence>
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
      </AnimatePresence>

      {/* Active Tasks List */}
      <div className="space-y-2 pt-1">
        <AnimatePresence mode="popLayout">
          {sortedTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-2"
            >
              <ListTodo className="w-6 h-6 mx-auto text-white/20" />
              <p className="text-xs text-white/40 font-medium">
                No active tasks. Click 'Add Task' to get started.
              </p>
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
        <div className="space-y-2 pt-3 border-t border-white/10">
          <p className="text-[11px] font-semibold text-white/30 uppercase tracking-wider">
            Completed ({completedTasks.length})
          </p>

          <div className="space-y-1.5">
            <AnimatePresence>
              {completedTasks.map((task) => (
                <motion.div
                  key={task._id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 font-sans text-xs text-white/70 hover:opacity-100 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className="text-white/50 hover:text-white transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </button>
                    <span className="line-through text-white/40">{task.title}</span>
                  </div>

                  <button
                    onClick={() => deleteTask(task._id)}
                    className="p-1 text-white/30 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
