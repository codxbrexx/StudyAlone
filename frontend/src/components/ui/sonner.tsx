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
      closeButton={false}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-black/20 group-[.toaster]:text-white/90 group-[.toaster]:border group-[.toaster]:border-white/10 group-[.toaster]:shadow-sm group-[.toaster]:backdrop-blur-sm group-[.toaster]:rounded-lg group-[.toaster]:py-1 group-[.toaster]:px-2.5 group-[.toaster]:font-sans group-[.toaster]:text-[11px] group-[.toaster]:font-medium group-[.toaster]:mt-12 group-[.toaster]:min-h-0 group-[.toaster]:w-auto group-[.toaster]:inline-flex group-[.toaster]:items-center group-[.toaster]:[&_svg]:hidden',
          title: 'group-[.toast]:text-white/90 group-[.toast]:text-[11px] group-[.toast]:font-medium',
          description: 'group-[.toast]:text-white/70 group-[.toast]:text-[10px]',
          icon: 'hidden group-[.toast]:hidden',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
