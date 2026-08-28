import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tag, AlertCircle, Calendar as CalendarIcon, Clock, Trash2 } from 'lucide-react';
import { format, parseISO, isAfter } from 'date-fns';

interface CalendarEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: any) => void;
  onDelete?: (id: string) => void;
  initialDate?: Date;
  existingEvent?: any;
}

export function CalendarEventDialog({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialDate,
  existingEvent,
}: CalendarEventDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');

  const [isAllDay, setIsAllDay] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('17:00');

  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevEvent, setPrevEvent] = useState(existingEvent);
  const [prevInitialDate, setPrevInitialDate] = useState(initialDate);

  if (isOpen !== prevIsOpen || existingEvent !== prevEvent || initialDate !== prevInitialDate) {
    setPrevIsOpen(isOpen);
    setPrevEvent(existingEvent);
    setPrevInitialDate(initialDate);
    if (isOpen) {
      setError('');
      if (existingEvent) {
        setTitle(existingEvent.title);
        setCategory(existingEvent.category || 'Work');
        setDescription(existingEvent.description || '');

        const start = existingEvent.dueDate ? new Date(existingEvent.dueDate) : new Date();
        const end = existingEvent.deadline ? new Date(existingEvent.deadline) : start;

        setStartDate(format(start, 'yyyy-MM-dd'));
        setStartTime(format(start, 'HH:mm'));
        setEndDate(format(end, 'yyyy-MM-dd'));
        setEndTime(format(end, 'HH:mm'));

        setIsAllDay(existingEvent.isAllDay ?? false);
      } else {
        const baseDate = initialDate || new Date();
        setTitle('');
        setCategory('Work');
        setStartDate(format(baseDate, 'yyyy-MM-dd'));
        setStartTime('09:00');
        setEndDate(format(baseDate, 'yyyy-MM-dd'));
        setEndTime('10:00');
        setIsAllDay(true);
        setDescription('');
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const start = parseISO(`${startDate}T${isAllDay ? '00:00:00' : startTime}`);
    const end = parseISO(`${endDate}T${isAllDay ? '23:59:59' : endTime}`);

    if (isAfter(start, end)) {
      setError('End date must be after start date.');
      return;
    }

    onSave({
      _id: existingEvent?._id,
      title,
      category,
      dueDate: start.toISOString(),
      deadline: end.toISOString(),
      isAllDay,
      description,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-2xl p-6 font-sans text-white">
        <DialogHeader className="border-b border-white/10 pb-3">
          <DialogTitle className="text-lg font-bold flex items-center justify-between">
            <span className="flex items-center gap-2 text-white">
              <CalendarIcon className="w-5 h-5 text-white/80" />
              {existingEvent ? 'Edit Calendar Event' : 'Schedule New Event'}
            </span>
            {existingEvent && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/10 text-white border border-white/10">
                {existingEvent.category}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Title */}
          <div className="space-y-1">
            <label htmlFor="title" className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Event Title
            </label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Team Sprint Review"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-semibold text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
              autoFocus
              required
            />
          </div>

          {/* Category & All Day */}
          <div className="grid grid-cols-2 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-white/50 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-white/70" /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-white/30"
              >
                <option value="Sprint">Sprint</option>
                <option value="Review">Review</option>
                <option value="Work">Work</option>
                <option value="Deep Work">Deep Work</option>
                <option value="Deadline">Deadline</option>
              </select>
            </div>

            <div className="flex items-center gap-2.5 h-10 px-3 bg-white/5 rounded-xl border border-white/10 justify-between">
              <span className="text-xs font-semibold text-white/70">All Day Event</span>
              <input
                type="checkbox"
                checked={isAllDay}
                onChange={(e) => setIsAllDay(e.target.checked)}
                className="w-4 h-4 rounded text-white focus:ring-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-white/50 flex items-center gap-1">
                <Clock className="w-3 h-3 text-white/60" /> Start Date
              </label>
              <div className="flex flex-col gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white"
                  required
                />
                {!isAllDay && (
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white"
                    required
                  />
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-white/50 flex items-center gap-1">
                <Clock className="w-3 h-3 text-white/60" /> End Date
              </label>
              <div className="flex flex-col gap-2">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white"
                  required
                />
                {!isAllDay && (
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white"
                    required
                  />
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-xs font-semibold flex items-center gap-2 bg-red-500/10 p-2.5 rounded-xl border border-red-500/20">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {/* Description */}
          <div className="space-y-1">
            <label htmlFor="desc" className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Notes & Description
            </label>
            <textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Event agenda or key objectives..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 min-h-[70px] text-xs font-medium text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 resize-none transition-colors"
            />
          </div>

          <DialogFooter className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            {existingEvent && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(existingEvent._id);
                  onClose();
                }}
                className="text-xs font-bold text-red-400 hover:bg-red-500/10 px-3 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5 border border-red-500/20 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-white/60 hover:text-white hover:bg-white/10 px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-white hover:bg-white/90 text-black font-bold px-5 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-lg"
              >
                {existingEvent ? 'Update Event' : 'Save Event'}
              </button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
