import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ListTodo,
  ArrowRight,
  CheckCircle2,
  Plus,
  Calendar,
  X,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useTaskStore, type Task } from '@/store/useTaskStore';
import { toast } from 'sonner';

interface PriorityTasksProps {
  tasks: Task[];
}

export function PriorityTasks({ tasks: initialTasks }: PriorityTasksProps) {
  const navigate = useNavigate();
  const { tasks, addTask, updateTask } = useTaskStore();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newEst, setNewEst] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeTasks = Array.isArray(tasks) && tasks.length > 0 ? tasks : initialTasks;
  const activeTasks = useMemo(() => safeTasks.filter((t) => !t.isCompleted), [safeTasks]);
  const completedTasks = useMemo(() => safeTasks.filter((t) => t.isCompleted), [safeTasks]);

  const totalTasks = safeTasks.length;
  const completedCount = completedTasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const toggleTask = async (task: Task) => {
    try {
      const willBeCompleted = !task.isCompleted;
      await updateTask(task._id, { isCompleted: willBeCompleted });
      if (willBeCompleted) {
        toast.success(`Completed "${task.title}"! +10 XP 🎉`);
      }
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleQuickAdd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await addTask({
        title: newTitle.trim(),
        priority: newPriority,
        estimatedPomodoros: newEst,
        category: 'Study',
      });
      setNewTitle('');
      setIsQuickAddOpen(false);
      toast.success('Task created successfully!');
    } catch {
      toast.error('Could not create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityStyles: Record<string, string> = {
    high: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    low: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  };

  return (
    <motion.div
      variants={{
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } },
      }}
      className="lg:col-span-2 h-full"
    >
      <Card className="h-full bg-[#161618] border border-white/[0.08] shadow-2xl flex flex-col text-white rounded-2xl overflow-hidden backdrop-blur-md">
        {/* Header */}
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 sm:p-6 pb-4 border-b border-white/[0.08] bg-white/[0.01]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)] shrink-0">
              <ListTodo className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-base sm:text-lg font-bold text-white tracking-tight">
                  To-Do & Tasks
                </CardTitle>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  {activeTasks.length} pending
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {completedCount} completed · {progressPercent}% completion rate today
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
              className="gap-1.5 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-white cursor-pointer transition-all"
            >
              {isQuickAddOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-indigo-400" />}
              {isQuickAddOpen ? 'Cancel' : 'Quick Add'}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/todo')}
              className="gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer transition-all"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardHeader>

        {/* Progress Strip */}
        <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-white/[0.04] bg-white/[0.01]">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5 font-medium">
            <span>Today's Progress</span>
            <span className="text-indigo-300 font-semibold">{progressPercent}%</span>
          </div>
          <div className="w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Quick Add Bar */}
        <AnimatePresence>
          {isQuickAddOpen && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleQuickAdd}
              className="border-b border-white/[0.08] bg-white/[0.02] p-4 space-y-3 overflow-hidden"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="What is your next focus task?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting || !newTitle.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add To-Do
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="text-[11px]">Priority:</span>
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewPriority(p)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                        newPriority === p
                          ? priorityStyles[p] + ' ring-1 ring-white/20'
                          : 'bg-white/[0.02] text-slate-400 border-white/5 hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-[11px]">
                  <span>Est:</span>
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNewEst(num)}
                      className={`w-5 h-5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        newEst === num
                          ? 'bg-indigo-500 text-white shadow-sm'
                          : 'bg-white/[0.04] text-slate-400 hover:text-white'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  <span className="text-[10px] text-slate-500">🍅</span>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Tasks List */}
        <CardContent className="flex-1 p-4 sm:p-5 overflow-y-auto max-h-[340px] scrollbar-none">
          {activeTasks.length === 0 ? (
            <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 bg-white/[0.01] rounded-2xl border border-dashed border-white/10">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-white">All caught up!</p>
              <p className="text-xs text-slate-400 max-w-[260px] mt-1">
                Zero pending to-dos for today. Ready for flow state or a new goal.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsQuickAddOpen(true)}
                className="mt-4 gap-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs font-semibold rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New To-Do
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeTasks.slice(0, 5).map((task) => (
                <div
                  key={task._id}
                  className="group flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] hover:border-white/[0.12] transition-all shadow-sm"
                >
                  {/* Interactive Checkbox */}
                  <button
                    type="button"
                    onClick={() => toggleTask(task)}
                    className="w-5 h-5 rounded-lg border border-white/20 hover:border-indigo-400 hover:bg-indigo-500/10 flex items-center justify-center text-transparent hover:text-indigo-300 transition-all cursor-pointer shrink-0"
                    title="Mark task completed"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </button>

                  {/* Task Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-xs text-white truncate group-hover:text-indigo-200 transition-colors">
                        {task.title}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/5 shrink-0">
                        {task.completedPomodoros}/{task.estimatedPomodoros} 🍅
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 text-[10px]">
                      {/* Priority pill */}
                      <span
                        className={`font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                          priorityStyles[task.priority] || priorityStyles.medium
                        }`}
                      >
                        {task.priority}
                      </span>

                      {/* Category */}
                      {(task as any).category && (
                        <span className="text-slate-400 bg-white/[0.03] px-1.5 py-0.5 rounded border border-white/5 truncate max-w-[90px]">
                          {(task as any).category}
                        </span>
                      )}

                      {/* Due date if available */}
                      {task.deadline && (
                        <span className="text-slate-400 flex items-center gap-1 ml-auto shrink-0 font-medium">
                          <Calendar className="w-2.5 h-2.5 text-slate-500" />
                          {new Date(task.deadline).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
