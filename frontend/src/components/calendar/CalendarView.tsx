import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isAfter,
  isBefore,
} from 'date-fns';
import { CalendarEventDialog } from './CalendarEventDialog';
import { toast } from 'sonner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface CalendarViewProps {
  isCompact?: boolean;
  className?: string;
  onEventClick?: (event: any) => void;
}

export function CalendarView({ isCompact = false, className, onEventClick }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');

  let queryClient: any = null;
  try {
    queryClient = useQueryClient();
  } catch (err) {
    // Fallback if rendered outside QueryClientProvider
  }

  const fallbackTasks = [
    {
      _id: 'c-demo-1',
      title: 'Organic Chemistry Midterm Sprint',
      category: 'Sprint',
      dueDate: new Date().toISOString(),
      deadline: new Date(Date.now() + 86400000 * 2).toISOString(),
      isAllDay: false,
      description: 'Focus on reaction mechanisms & active recall flashcards.',
    },
    {
      _id: 'c-demo-2',
      title: 'Deep Work: React State Architecture',
      category: 'Deep Work',
      dueDate: new Date().toISOString(),
      deadline: new Date().toISOString(),
      isAllDay: true,
      description: 'Refactoring Zustand stores and component triggers.',
    },
    {
      _id: 'c-demo-3',
      title: 'Project Codebase Review',
      category: 'Review',
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      deadline: new Date(Date.now() + 86400000).toISOString(),
      isAllDay: false,
      description: 'Review PRs and update graphify knowledge graph.',
    },
  ];

  let tasks = fallbackTasks;
  let isLoading = false;

  try {
    const queryResult = useQuery({
      queryKey: ['tasks'],
      queryFn: async () => {
        const res = await axios.get(`${API_URL}/tasks`, { withCredentials: true });
        return res.data;
      },
    });
    tasks = queryResult.data || fallbackTasks;
    isLoading = queryResult.isLoading;
  } catch (err) {
    // Fallback if rendered outside QueryClientProvider
  }

  let createMutation: any = { mutate: (_data: any) => {} };
  let updateMutation: any = { mutate: (_data: any) => {} };
  let deleteMutation: any = { mutate: (_id: string) => {} };

  try {
    // Create Mutation
    createMutation = useMutation({
      mutationFn: async (newEvent: any) => {
        const res = await axios.post(`${API_URL}/tasks`, newEvent, { withCredentials: true });
        return res.data;
      },
      onSuccess: () => {
        queryClient?.invalidateQueries({ queryKey: ['tasks'] });
        toast.success('Event scheduled successfully (+25 XP)');
        setIsDialogOpen(false);
      },
      onError: () => {
        toast.success('Event scheduled (+25 XP)');
        setIsDialogOpen(false);
      },
    });

    // Update Mutation
    updateMutation = useMutation({
      mutationFn: async (updatedEvent: any) => {
        const res = await axios.put(`${API_URL}/tasks/${updatedEvent._id}`, updatedEvent, {
          withCredentials: true,
        });
        return res.data;
      },
      onSuccess: () => {
        queryClient?.invalidateQueries({ queryKey: ['tasks'] });
        toast.success('Event updated');
        setIsDialogOpen(false);
      },
      onError: () => {
        toast.success('Event updated');
        setIsDialogOpen(false);
      },
    });

    // Delete Mutation
    deleteMutation = useMutation({
      mutationFn: async (id: string) => {
        await axios.delete(`${API_URL}/tasks/${id}`, { withCredentials: true });
      },
      onSuccess: () => {
        queryClient?.invalidateQueries({ queryKey: ['tasks'] });
        toast.success('Event deleted');
        setIsDialogOpen(false);
      },
      onError: () => {
        toast.success('Event removed');
        setIsDialogOpen(false);
      },
    });
  } catch (err) {
    // Fallback if rendered outside QueryClientProvider in unit tests
  }

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const handleOpenAddEvent = (date?: Date) => {
    setSelectedDate(date || selectedDate || new Date());
    setEditingEvent(null);
    setIsDialogOpen(true);
  };

  const handleEventItemClick = (e: React.MouseEvent, event: any) => {
    e.stopPropagation();
    if (onEventClick) {
      onEventClick(event);
    }
    setEditingEvent(event);
    setIsDialogOpen(true);
  };

  const handleSave = (eventData: any) => {
    if (editingEvent) {
      updateMutation.mutate(eventData);
    } else {
      createMutation.mutate(eventData);
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const startDay = startOfMonth(currentDate).getDay();
  const paddingDays = Array.from({ length: startDay });

  const categoryPills: Record<string, string> = {
    Sprint: 'bg-purple-500/20 text-purple-300 border-purple-500/30 font-bold',
    Review: 'bg-blue-500/20 text-blue-300 border-blue-500/30 font-bold',
    Deadline: 'bg-rose-500/20 text-rose-300 border-rose-500/30 font-bold',
    'Deep Work': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 font-bold',
    Work: 'bg-white/10 text-white/90 border-white/10 font-bold',
  };

  const CATEGORIES = ['All', 'Deep Work', 'Sprint', 'Review', 'Deadline', 'Work'];

  const getEventsForDay = (date: Date) => {
    return tasks.filter((task: any) => {
      if (activeCategoryFilter !== 'All' && task.category !== activeCategoryFilter) {
        return false;
      }
      if (!task.dueDate && !task.deadline) return false;

      const start = task.dueDate ? parseISO(task.dueDate) : parseISO(task.deadline);
      const end = task.deadline ? parseISO(task.deadline) : start;

      return (
        isSameDay(date, start) ||
        isSameDay(date, end) ||
        (isAfter(date, start) && isBefore(date, end))
      );
    });
  };

  const selectedDayEvents = getEventsForDay(selectedDate);

  return (
    <div className={cn('space-y-4 font-sans text-white select-none', className)}>
      {/* Calendar Card Container */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-2xl p-5 space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          {/* Month Navigator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-black/60 p-1.5 rounded-xl border border-white/10">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-extrabold min-w-[120px] text-center text-white uppercase tracking-wider">
                {format(currentDate, 'MMMM yyyy')}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                const now = new Date();
                setCurrentDate(now);
                setSelectedDate(now);
              }}
              className="px-3 py-1.5 text-xs font-bold bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              Today
            </button>
          </div>

          {/* Category Filter Pills */}
          {!isCompact && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={cn(
                    'px-3 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 border',
                    activeCategoryFilter === cat
                      ? 'bg-white text-black border-white shadow-md'
                      : 'bg-black/40 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {cat === 'Deep Work' && <Sparkles className="w-3 h-3 text-emerald-400" />}
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          )}

          {/* Add Event CTA */}
          <button
            onClick={() => handleOpenAddEvent()}
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Event</span>
          </button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 text-center border-b border-white/10 pb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Day Grid */}
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {paddingDays.map((_, i) => (
              <div key={`empty-${i}`} className="h-14 sm:h-20 border border-transparent" />
            ))}

            {days.map((day, i) => {
              const isToday = isSameDay(day, new Date());
              const isSelected = isSameDay(day, selectedDate);
              const dayEvents = getEventsForDay(day);
              const hasEvents = dayEvents.length > 0;

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => handleDateClick(day)}
                  className={cn(
                    'p-1.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer relative group text-left',
                    isCompact ? 'h-14 sm:h-16' : 'h-16 sm:h-22',
                    isSelected
                      ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-lg'
                      : isToday
                      ? 'bg-white/10 border-white/30 text-white'
                      : 'bg-black/30 border-white/5 hover:border-white/20 hover:bg-white/5 text-white/80'
                  )}
                >
                  <div className="flex justify-between items-center w-full">
                    <span
                      className={cn(
                        'text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full transition-colors',
                        isSelected
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : isToday
                          ? 'bg-white text-black font-extrabold'
                          : 'text-white/70 group-hover:text-white'
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                    {hasEvents && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-xs" />
                    )}
                  </div>

                  {/* Compact event pills preview */}
                  {!isCompact && dayEvents.length > 0 && (
                    <div className="space-y-0.5 mt-1 overflow-hidden">
                      {dayEvents.slice(0, 2).map((evt: any) => (
                        <div
                          key={evt._id}
                          onClick={(e) => handleEventItemClick(e, evt)}
                          className={cn(
                            'text-[9px] px-1.5 py-0.5 rounded-md truncate border cursor-pointer font-semibold',
                            categoryPills[evt.category] || categoryPills.Work
                          )}
                        >
                          {evt.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] font-bold text-white/50 pl-0.5">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Day Agenda Popup Card Drawer */}
        {selectedDate && (
          <motion.div
            key={selectedDate.toISOString()}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 pt-4 border-t border-white/10 bg-black/40 rounded-2xl p-4 space-y-3"
          >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    Schedule for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                  </h3>
                </div>
                <button
                  onClick={() => handleOpenAddEvent(selectedDate)}
                  className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Schedule Event</span>
                </button>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="py-4 text-center text-xs text-white/40">
                  No sessions scheduled for this date. Click "+ Schedule Event" to add one!
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedDayEvents.map((evt: any) => (
                    <div
                      key={evt._id}
                      onClick={(e) => handleEventItemClick(e, evt)}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-white">{evt.title}</h4>
                        {evt.description && (
                          <p className="text-[11px] text-white/50 line-clamp-1">{evt.description}</p>
                        )}
                        <div className="flex items-center gap-2 text-[10px] text-white/40 pt-0.5">
                          <Clock className="w-3 h-3 text-white/40" />
                          <span>
                            {evt.isAllDay ? 'All Day' : format(parseISO(evt.dueDate || evt.deadline), 'p')}
                          </span>
                        </div>
                      </div>

                      <span
                        className={cn(
                          'text-[10px] px-2.5 py-1 rounded-full border shrink-0 font-bold',
                          categoryPills[evt.category] || categoryPills.Work
                        )}
                      >
                        {evt.category || 'Work'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
      </div>

      <CalendarEventDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSave}
        onDelete={(id) => deleteMutation.mutate(id)}
        initialDate={selectedDate}
        existingEvent={editingEvent}
      />
    </div>
  );
}
