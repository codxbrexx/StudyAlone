import { useTheme } from 'next-themes';
/* eslint-disable react-refresh/only-export-components */
import { Toaster as Sonner, toast } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  useTheme(); // theme detection available for future use

  return (
    <Sonner
      theme="dark"
      position="top-right"
      closeButton={true}
      richColors={false}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-[#0c0e14]/90 group-[.toaster]:text-white group-[.toaster]:border group-[.toaster]:border-white/20 group-[.toaster]:shadow-2xl group-[.toaster]:backdrop-blur-xl group-[.toaster]:rounded-xl group-[.toaster]:py-2.5 group-[.toaster]:px-3.5 group-[.toaster]:font-sans group-[.toaster]:text-xs group-[.toaster]:font-medium group-[.toaster]:mt-4 sm:group-[.toaster]:mt-12 group-[.toaster]:items-center',
          title: 'group-[.toast]:text-white font-semibold text-xs',
          description: 'group-[.toast]:text-neutral-300 text-[11px] font-normal mt-0.5',
          actionButton:
            'group-[.toast]:bg-white group-[.toast]:text-slate-900 font-bold text-xs rounded-lg px-2 py-1',
          cancelButton:
            'group-[.toast]:bg-white/10 group-[.toast]:text-white text-xs rounded-lg px-2 py-1',
          closeButton:
            'group-[.toast]:bg-white/10 group-[.toast]:border group-[.toast]:border-white/20 group-[.toast]:text-white/70 hover:group-[.toast]:text-white',
          success:
            'group-[.toaster]:border-emerald-500/30 group-[.toaster]:bg-[#081510]/90',
          error:
            'group-[.toaster]:border-rose-500/30 group-[.toaster]:bg-[#1a0c10]/90',
          info:
            'group-[.toaster]:border-sky-500/30 group-[.toaster]:bg-[#0c131d]/90',
          warning:
            'group-[.toaster]:border-amber-500/30 group-[.toaster]:bg-[#18140c]/90',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
