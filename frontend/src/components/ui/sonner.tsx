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
      gap={8}
      offset={{ top: 76, right: 20 }}
      mobileOffset={{ top: 72, left: 16, right: 16 }}
      className="toaster group pointer-events-auto select-none font-sans"
      toastOptions={{
        classNames: {
          // One consistent dark surface for every toast; type is conveyed by a
          // single left accent bar + icon color, not by recoloring the whole
          // card — keeps a run of mixed success/error/info toasts looking like
          // one coherent system instead of a row of different-colored boxes.
          toast:
            'group toast group-[.toaster]:bg-[#13141a] group-[.toaster]:text-white group-[.toaster]:border group-[.toaster]:border-white/[0.08] group-[.toaster]:border-l-[3px] group-[.toaster]:border-l-white/20 group-[.toaster]:shadow-[0_10px_28px_rgba(0,0,0,0.4)] group-[.toaster]:rounded-xl group-[.toaster]:py-2.5 sm:group-[.toaster]:py-3 group-[.toaster]:px-3 sm:group-[.toaster]:px-4 group-[.toaster]:text-xs group-[.toaster]:font-medium group-[.toaster]:items-center group-[.toaster]:gap-2.5 sm:group-[.toaster]:gap-3 group-[.toaster]:max-w-[300px] sm:group-[.toaster]:max-w-[360px] group-[.toaster]:transition-all',
          title: 'group-[.toast]:text-white font-semibold text-[12px] sm:text-[13px] tracking-[-0.01em] leading-snug',
          description: 'group-[.toast]:text-white/60 text-[11px] sm:text-[12px] font-normal mt-0.5 leading-relaxed',
          actionButton:
            'group-[.toast]:bg-white group-[.toast]:text-slate-950 font-semibold text-[11px] rounded-lg px-2.5 py-1 hover:bg-white/90 transition-colors active:scale-95',
          cancelButton:
            'group-[.toast]:bg-white/[0.06] group-[.toast]:text-white/70 hover:group-[.toast]:text-white hover:group-[.toast]:bg-white/[0.1] text-[11px] rounded-lg px-2.5 py-1 transition-colors',
          closeButton:
            'group-[.toast]:bg-white/[0.06] group-[.toast]:border group-[.toast]:border-white/10 group-[.toast]:text-white/50 hover:group-[.toast]:text-white hover:group-[.toast]:bg-white/[0.12] group-[.toast]:w-5 group-[.toast]:h-5 group-[.toast]:rounded-full transition-colors',
          icon: 'shrink-0',
          success: 'group-[.toaster]:border-l-emerald-400 [&_[data-icon]]:text-emerald-400',
          error: 'group-[.toaster]:border-l-rose-400 [&_[data-icon]]:text-rose-400',
          info: 'group-[.toaster]:border-l-sky-400 [&_[data-icon]]:text-sky-400',
          warning: 'group-[.toaster]:border-l-amber-400 [&_[data-icon]]:text-amber-400',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
