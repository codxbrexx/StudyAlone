import * as React from 'react';
import { DayPicker } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3 bg-[#0c0c0e] text-white border border-white/10 rounded-2xl shadow-xl', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        caption: 'flex justify-center pt-1 relative items-center text-white font-bold',
        caption_label: 'text-sm font-bold text-white',

        // --- BUTTON NAVIGATION ---
        nav: 'space-x-1 flex items-center',
        nav_button: cn(
          buttonVariants({ variant: 'outline' }),
          'h-7 w-7 bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 p-0 opacity-80 hover:opacity-100 rounded-lg'
        ),
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',

        table: 'w-full border-collapse space-y-1',
        head_row: 'flex text-white/40',
        head_cell: 'text-white/40 rounded-md w-9 font-bold text-[0.75rem] uppercase',
        row: 'flex w-full mt-2',
        cell: 'h-9 w-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20',
        day: cn(
          buttonVariants({ variant: 'ghost' }),
          'h-9 w-9 p-0 font-semibold text-white/80 hover:bg-white/10 hover:text-white rounded-xl transition-colors'
        ),
        day_range_end: 'day-range-end',
        day_selected:
          'bg-emerald-500 text-white hover:bg-emerald-400 focus:bg-emerald-500 font-bold shadow-md rounded-xl',
        day_today: 'bg-white/15 text-white font-bold border border-white/20 rounded-xl',
        day_outside:
          'day-outside text-white/30 opacity-40 aria-selected:bg-emerald-500/50 aria-selected:text-white',
        day_disabled: 'text-white/20 opacity-30',
        day_range_middle: 'aria-selected:bg-white/10 aria-selected:text-white',
        day_hidden: 'invisible',
        ...classNames,
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };
