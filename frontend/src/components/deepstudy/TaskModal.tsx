import React, { useState } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  ArrowLeft,
  ListTodo,
  Plus,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import { ModalShell } from './ModalShell';
import { useTaskStore, type Task } from '@/store/useTaskStore';
import { useTimerStore } from '@/store/useTimerStore';
import { TaskItem } from '../task-manager/TaskItem';
import { TaskForm } from '../task-manager/TaskForm';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = ['Work', 'Study', 'Personal', 'Health', 'Coding', 'Creative'];

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose }) => {
  const { tasks, addTask, updateTask, deleteTask } = useTaskStore();
  const { activeTaskTitle, setActiveTaskTitle } = useTimerStore();

  const [activeTab, setActiveTab] = useState<'tasks' | 'events'>('tasks');
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [taskForm, setTaskForm] = useState({
    title: '',
    estimatedPomodoros: 1,
    priority: 'medium' as 'high' | 'medium' | 'low',
    deadline: new Date().toISOString().split('T')[0],
    category: 'Work',
  });

  // Event Form State matching CalendarEventDialog
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('Sep 03, 2026');
  const [eventTime, setEventTime] = useState('05:00 PM');
  const [eventNote, setEventNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [showCalendarPicker, setShowCalendarPicker] = useState(false);

  if (!isOpen) return null;

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const completedTasks = safeTasks.filter((t) => t.isCompleted);
  const activeTasks = safeTasks.filter((t) => !t.isCompleted);

  const filteredTasks = (filter === 'completed' ? completedTasks : activeTasks).filter((t) => {
    const matchesPriority =
      filter === 'all' || filter === 'completed' || t.priority === filter;
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesPriority && matchesSearch;
  });

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedTasks = [...filteredTasks].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const totalPomodoros = safeTasks.reduce((acc, t) => acc + t.estimatedPomodoros, 0);
  const finishedPomodoros = safeTasks.reduce((acc, t) => acc + t.completedPomodoros, 0);
  const progressPercent = totalPomodoros > 0 ? Math.round((finishedPomodoros / totalPomodoros) * 100) : 0;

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

  const handleTaskSubmit = () => {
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
      addTask(taskData);
      toast.success('Task added (+25 XP)');
    }
    resetForm();
  };

  const handleToggleComplete = (task: Task) => {
    updateTask(task._id, { isCompleted: !task.isCompleted });
    if (!task.isCompleted) toast.success('Task completed (+50 XP)');
  };

  const handleSelectTask = (task: Task) => {
    setActiveTaskTitle(task.title);
    toast.success(`Active focus task set to "${task.title}"`);
  };

  const handleCreateEvent = async () => {
    if (!eventName.trim()) {
      toast.error('Event name is required');
      return;
    }
    try {
      await addTask({
        title: `[Event] ${eventName.trim()}`,
        description: eventNote,
        priority: 'medium',
        estimatedPomodoros: 1,
        category: 'Event',
        deadline: eventDate,
        dueDate: eventDate,
      });
      setEventName('');
      setEventNote('');
      setActiveTab('tasks');
      toast.success('Event scheduled');
    } catch (error) {
      console.error(error);
    }
  };

  const timePills = [
    '7:00 AM',
    '9:00 AM',
    '11:00 AM',
    '1:00 PM',
    '3:00 PM',
    '5:00 PM',
    '7:00 PM',
    '9:00 PM',
    '11:00 PM',
  ];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={
        <div className="flex items-center gap-2 text-white font-bold text-base sm:text-lg">
          <ListTodo className="w-5 h-5 text-purple-400" />
          <span>Task & Study Queue</span>
        </div>
      }
      headerRight={
        <div className="flex items-center gap-2">
          {activeTab === 'tasks' && (
            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-100 transition-all shadow-sm cursor-pointer"
            >
              {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{isAdding ? 'Close' : 'New Task'}</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5 select-none font-sans text-white">
        {/* Main Capsule Tab Switcher matching reference scene modal */}
        <div className="flex justify-center">
          <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10 shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'tasks'
                  ? 'bg-white text-black shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <ListTodo className="w-4 h-4" />
              <span>Tasks</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-white text-black shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Events</span>
            </button>
          </div>
        </div>

        {/* TAB 1: TASKS */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            {/* Sub Tabs with underline indicator matching the image */}
            <div className="flex justify-center border-b border-white/10 pb-3 gap-6 sm:gap-10 text-xs font-semibold overflow-x-auto scrollbar-none">
              {(['all', 'high', 'medium', 'low', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`capitalize transition-colors pb-1 border-b-2 -mb-[13px] whitespace-nowrap cursor-pointer ${
                    filter === tab
                      ? 'border-white text-white font-bold'
                      : 'border-transparent text-white/50 hover:text-white'
                  }`}
                >
                  {tab === 'all'
                    ? 'All Tasks'
                    : tab === 'completed'
                    ? `Completed (${completedTasks.length})`
                    : `${tab} Priority`}
                </button>
              ))}
            </div>

            {/* Search Input Bar */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by name or category..."
                className="w-full bg-white/5 hover:bg-white/[0.08] focus:bg-white/[0.08] border border-white/10 focus:border-purple-500/50 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Inline Task Form */}
            <AnimatePresence>
              {isAdding && (
                <TaskForm
                  isAdding={isAdding}
                  taskForm={taskForm}
                  setTaskForm={setTaskForm}
                  editingTaskId={editingTaskId}
                  handleSubmit={handleTaskSubmit}
                  categories={CATEGORIES}
                  onCancel={resetForm}
                />
              )}
            </AnimatePresence>

            {/* Task Items List */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence mode="popLayout">
                {sortedTasks.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-10 bg-white/[0.02] border border-white/10 rounded-2xl p-6 space-y-2"
                  >
                    <ListTodo className="w-8 h-8 mx-auto text-white/20" />
                    <p className="text-xs font-semibold text-white/70">
                      {searchQuery
                        ? 'No matching tasks found'
                        : filter === 'completed'
                        ? 'No completed tasks yet'
                        : 'No tasks in this category'}
                    </p>
                    <p className="text-[11px] text-white/40">
                      {searchQuery
                        ? 'Try clearing your search query.'
                        : "Click 'New Task' above to add your study goals."}
                    </p>
                  </motion.div>
                ) : (
                  sortedTasks.map((task) => (
                    <TaskItem
                      key={task._id}
                      task={task}
                      isSelected={activeTaskTitle === task.title}
                      onToggle={handleToggleComplete}
                      onEdit={handleEditClick}
                      onDelete={deleteTask}
                      onSelectTask={handleSelectTask}
                      onPriorityChange={(id, p) => updateTask(id, { priority: p })}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Progress Bar & Focus Indicator */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
              <div className="flex items-center gap-3">
                <span>
                  Active: <strong className="text-white">{activeTasks.length}</strong>
                </span>
                <span>•</span>
                <span>
                  Done: <strong className="text-emerald-400">{completedTasks.length}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/50">Pomodoros:</span>
                <span className="text-[11px] font-mono text-purple-300 font-bold">
                  {finishedPomodoros}/{totalPomodoros} ({progressPercent}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EVENTS */}
        {activeTab === 'events' && (
          <div className="space-y-4 pt-1 text-xs">
            {/* Sub-Header */}
            <div className="flex items-center gap-2 font-semibold text-white/90 text-sm pb-1">
              <ArrowLeft
                className="w-4 h-4 text-white/70 hover:text-white cursor-pointer"
                onClick={() => setActiveTab('tasks')}
              />
              <span>Add Event to Schedule</span>
            </div>

            {/* Event Name */}
            <div className="space-y-1.5">
              <label className="text-white/70 font-semibold text-xs">Event title *</label>
              <input
                type="text"
                placeholder="Study session, mock exam, or group review"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-white/30 font-medium placeholder-white/30"
              />
            </div>

            {/* Date Picker */}
            <div className="space-y-1.5 relative">
              <label className="text-white/70 font-semibold text-xs">Date</label>
              <div
                onClick={() => setShowCalendarPicker(!showCalendarPicker)}
                className="relative flex items-center bg-white/5 border border-white/10 hover:border-white/30 rounded-xl px-4 py-2.5 cursor-pointer transition-colors"
              >
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full bg-transparent text-xs text-white focus:outline-none font-medium cursor-pointer"
                />
                <div className="flex items-center gap-2 text-white/50 shrink-0">
                  {eventDate && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEventDate('');
                      }}
                      className="text-xs hover:text-white cursor-pointer px-1"
                    >
                      ✕
                    </button>
                  )}
                  <CalendarIcon className="w-4 h-4 text-white/70" />
                </div>
              </div>

              {/* Mini Calendar Popover */}
              {showCalendarPicker && (
                <div className="absolute top-full left-0 mt-2 z-50 w-72 bg-[#0c0e14]/95 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between font-bold text-xs text-white">
                    <span>September 2026</span>
                    <div className="flex gap-1">
                      <button type="button" className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer">‹</button>
                      <button type="button" className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer">›</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-white/50 font-semibold">
                    <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                      const dateStr = `Sep ${day < 10 ? '0' + day : day}, 2026`;
                      const isSelected = eventDate === dateStr || eventDate.includes(`${day}`);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            setEventDate(dateStr);
                            setShowCalendarPicker(false);
                          }}
                          className={`py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-white text-slate-900 font-bold shadow'
                              : 'hover:bg-white/10 text-white/80'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Time Picker & Preset Pills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-white/70 font-semibold text-xs">Time (Optional)</label>
                {eventTime && (
                  <button
                    type="button"
                    onClick={() => setEventTime('')}
                    className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    ✕ Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                placeholder="e.g. 05:00 PM"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-white/30 font-medium"
              />

              {/* Time Presets Carousel */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {timePills.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEventTime(t)}
                    className={`shrink-0 border rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      eventTime === t
                        ? 'bg-white text-slate-900 border-white font-bold'
                        : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Note Collapsible */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowNoteInput(!showNoteInput)}
                className="text-xs font-semibold text-white/70 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <span>Note</span>
                <span className="text-[10px]">▼</span>
              </button>
              {showNoteInput && (
                <textarea
                  rows={2}
                  value={eventNote}
                  onChange={(e) => setEventNote(e.target.value)}
                  placeholder="Add details or study instructions..."
                  className="w-full mt-2 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none placeholder-white/30 resize-none"
                />
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleCreateEvent}
                className="bg-white hover:bg-neutral-100 text-slate-900 font-extrabold px-6 py-2.5 rounded-xl text-xs transition-colors shadow-md cursor-pointer"
              >
                Create Event
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
