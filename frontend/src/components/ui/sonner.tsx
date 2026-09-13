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
          toast:
            'group toast group-[.toaster]:bg-[#0b0e17]/95 group-[.toaster]:text-white group-[.toaster]:border group-[.toaster]:border-white/[0.12] group-[.toaster]:shadow-[0_16px_36px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.07)] group-[.toaster]:backdrop-blur-2xl group-[.toaster]:rounded-2xl group-[.toaster]:py-2.5 group-[.toaster]:px-3.5 group-[.toaster]:text-xs group-[.toaster]:font-medium group-[.toaster]:items-center group-[.toaster]:max-w-[350px] group-[.toaster]:transition-all',
          title: 'group-[.toast]:text-white font-semibold text-[12px] tracking-[-0.01em] leading-tight',
          description: 'group-[.toast]:text-neutral-300 text-[11px] font-normal mt-0.5 leading-relaxed',
          actionButton:
            'group-[.toast]:bg-white group-[.toast]:text-slate-950 font-bold text-[11px] rounded-lg px-2.5 py-1 hover:bg-neutral-100 transition-all active:scale-95 shadow-sm',
          cancelButton:
            'group-[.toast]:bg-white/10 group-[.toast]:text-white/80 hover:group-[.toast]:text-white text-[11px] rounded-lg px-2.5 py-1 transition-colors',
          closeButton:
            'group-[.toast]:bg-white/[0.08] group-[.toast]:border group-[.toast]:border-white/10 group-[.toast]:text-white/60 hover:group-[.toast]:text-white hover:group-[.toast]:bg-white/[0.16] group-[.toast]:w-5 group-[.toast]:h-5 group-[.toast]:rounded-full transition-colors',
          icon: 'group-[.toast]:text-white/80 shrink-0 mr-1',
          success:
            'group-[.toaster]:border-emerald-500/25 group-[.toaster]:bg-[#07140e]/95',
          error:
            'group-[.toaster]:border-rose-500/25 group-[.toaster]:bg-[#16080d]/95',
          info:
            'group-[.toaster]:border-sky-500/25 group-[.toaster]:bg-[#08111c]/95',
          warning:
            'group-[.toaster]:border-amber-500/25 group-[.toaster]:bg-[#140f06]/95',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
