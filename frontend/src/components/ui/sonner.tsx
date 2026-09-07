import { useTheme } from 'next-themes';
/* eslint-disable react-refresh/only-export-components */
import { Toaster as Sonner, toast } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  useTheme();

  return (
    <Sonner
      theme="dark"
      position="top-right"
      closeButton={true}
      richColors={false}
      gap={6}
      offset={16}
      className="toaster group pointer-events-auto select-none font-sans"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-[#0e1118]/95 group-[.toaster]:text-white group-[.toaster]:border group-[.toaster]:border-white/15 group-[.toaster]:shadow-xl group-[.toaster]:backdrop-blur-2xl group-[.toaster]:rounded-xl group-[.toaster]:py-2 group-[.toaster]:px-3 group-[.toaster]:text-xs group-[.toaster]:font-medium group-[.toaster]:mt-2 sm:group-[.toaster]:mt-3 group-[.toaster]:items-center group-[.toaster]:max-w-[340px]',
          title: 'group-[.toast]:text-white font-semibold text-[11.5px] sm:text-xs leading-tight',
          description: 'group-[.toast]:text-neutral-300 text-[10px] sm:text-[11px] font-normal mt-0.5 leading-snug',
          actionButton:
            'group-[.toast]:bg-white group-[.toast]:text-slate-950 font-bold text-[10.5px] rounded-lg px-2.5 py-1 transition-transform active:scale-95',
          cancelButton:
            'group-[.toast]:bg-white/10 group-[.toast]:text-white text-[10.5px] rounded-lg px-2 py-1',
          closeButton:
            'group-[.toast]:bg-white/10 group-[.toast]:border-none group-[.toast]:text-white/60 hover:group-[.toast]:text-white group-[.toast]:w-5 group-[.toast]:h-5',
          success:
            'group-[.toaster]:border-emerald-500/30 group-[.toaster]:bg-[#081510]/95',
          error:
            'group-[.toaster]:border-rose-500/30 group-[.toaster]:bg-[#1a0c10]/95',
          info:
            'group-[.toaster]:border-sky-500/30 group-[.toaster]:bg-[#0c131d]/95',
          warning:
            'group-[.toaster]:border-amber-500/30 group-[.toaster]:bg-[#18140c]/95',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
