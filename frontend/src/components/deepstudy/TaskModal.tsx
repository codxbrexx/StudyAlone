import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { TaskManager } from '../TaskManager';
import { useTaskStore } from '../../store/useTaskStore';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose }) => {
  const { addTask } = useTaskStore();

  const [activeTab, setActiveTab] = useState<'tasks' | 'events'>('tasks');

  // Event Form State matching CalendarEventDialog
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('Sep 03, 2026');
  const [eventTime, setEventTime] = useState('05:00 PM');
  const [eventNote, setEventNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [showCalendarPicker, setShowCalendarPicker] = useState(false);

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans text-white select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-[620px] bg-[#0d0e10]/95 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col p-6 space-y-4 backdrop-blur-2xl max-h-[85vh]">
        {/* Header Tabs */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2 shrink-0">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`text-base font-bold transition-all relative pb-1 cursor-pointer ${
                activeTab === 'tasks' ? 'text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              Tasks
              {activeTab === 'tasks' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`text-base font-bold transition-all relative pb-1 cursor-pointer ${
                activeTab === 'events' ? 'text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              Events
              {activeTab === 'events' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full" />
              )}
            </button>
          </div>

          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* TAB 1: TASKS VIEW (Using full TaskManager) */}
          {activeTab === 'tasks' && <TaskManager />}

          {/* TAB 2: EVENTS VIEW (Matching Calendar Event Form) */}
          {activeTab === 'events' && (
            <div className="space-y-4 pt-1 text-xs">
              {/* Sub-Header */}
              <div className="flex items-center gap-2 font-semibold text-white/90 text-sm pb-1">
                <ArrowLeft
                  className="w-4 h-4 text-white/70 hover:text-white cursor-pointer"
                  onClick={() => setActiveTab('tasks')}
                />
                <span>Add event</span>
              </div>

              {/* Event Name */}
              <div className="space-y-1.5">
                <label className="text-white/70 font-semibold text-xs">Event name *</label>
                <input
                  type="text"
                  placeholder="Event title"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full bg-[#181a1d] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/30 font-medium placeholder-white/30"
                />
              </div>

              {/* Date Picker */}
              <div className="space-y-1.5 relative">
                <label className="text-white/70 font-semibold text-xs">Date</label>
                <div
                  onClick={() => setShowCalendarPicker(!showCalendarPicker)}
                  className="relative flex items-center bg-[#181a1d] border border-white/10 hover:border-white/30 rounded-xl px-4 py-3 cursor-pointer transition-colors"
                >
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-transparent text-sm text-white focus:outline-none font-medium cursor-pointer"
                  />
                  <div className="flex items-center gap-2 text-white/50 shrink-0">
                    {eventDate && (
                      <button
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
                  <div className="absolute top-full left-0 mt-2 z-50 w-72 bg-[#181a1d] border border-white/15 rounded-2xl p-4 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between font-bold text-xs text-white">
                      <span>September 2026</span>
                      <div className="flex gap-1">
                        <button className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white">‹</button>
                        <button className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white">›</button>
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
                  className="w-full bg-[#181a1d] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/30 font-medium"
                />

                {/* Time Presets Carousel */}
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {timePills.map((t) => (
                    <button
                      key={t}
                      onClick={() => setEventTime(t)}
                      className={`shrink-0 border rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        eventTime === t
                          ? 'bg-white text-slate-900 border-white font-bold'
                          : 'border-white/20 text-white/80 hover:bg-white/10'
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
                    className="w-full mt-2 bg-[#181a1d] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none placeholder-white/30 resize-none"
                  />
                )}
              </div>

              {/* Submit Action Row */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleCreateEvent}
                  className="bg-white hover:bg-neutral-100 text-slate-900 font-extrabold px-6 py-2.5 rounded-xl text-sm transition-colors shadow-md cursor-pointer"
                >
                  Create
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
