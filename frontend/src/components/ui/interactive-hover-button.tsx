import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InteractiveHoverButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  icon?: React.ReactNode;
}

const InteractiveHoverButton = React.forwardRef<
  HTMLButtonElement,
  InteractiveHoverButtonProps
>(({ text = "Button", children, icon = <ArrowRight className="w-4 h-4" />, className, ...props }, ref) => {
  const content = children || text;

  return (
    <button
      ref={ref}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-full border border-indigo-600/20 bg-indigo-600 px-6 py-3 text-center font-bold text-white shadow-md shadow-indigo-600/20 transition-all duration-300",
        className,
      )}
      {...props}
    >
      {/* Background dot placed before text */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-0 h-2.5 w-2.5 rounded-full bg-white transition-all duration-300 group-hover:left-0 group-hover:top-0 group-hover:translate-y-0 group-hover:h-full group-hover:w-full group-hover:rounded-none group-hover:scale-[2] group-hover:bg-white" />

      {/* Initial text content offset to right of dot */}
      <span className="relative z-10 inline-flex items-center justify-center gap-2 pl-3 translate-x-0 transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0">
        {content}
      </span>

      {/* Hover text content */}
      <div className="absolute top-0 left-0 z-20 flex h-full w-full translate-x-12 items-center justify-center gap-2 text-indigo-600 font-bold opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
        <span>{content}</span>
        {icon}
      </div>
    </button>
  );
});

InteractiveHoverButton.displayName = "InteractiveHoverButton";

export { InteractiveHoverButton };
