import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Calendar, Globe, Maximize2, Minimize2 } from 'lucide-react';

interface RealTimeClockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RealTimeClockModal: React.FC<RealTimeClockModalProps> = ({ isOpen, onClose }) => {
  const [time, setTime] = useState<Date>(new Date());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isOpen) return null;

  const hours = String(time.getHours()).padStart(2, '0');
  const minutes = String(time.getMinutes()).padStart(2, '0');
  const seconds = String(time.getSeconds()).padStart(2, '0');
  const ampm = time.getHours() >= 12 ? 'PM' : 'AM';

  const dayName = time.toLocaleDateString('en-US', { weekday: 'long' });
  const dateString = time.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timeZoneName = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const toggleFullscreenMode = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-between p-8 sm:p-12 select-none font-sans text-white bg-black/85 backdrop-blur-2xl"
      >
        {/* Top Control Bar */}
        <div className="w-full flex items-center justify-between z-20">
          <div className="flex items-center gap-2 text-white/70 font-semibold text-xs bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
            <Clock className="w-4 h-4 text-white" />
            <span>Real-Time Wall Clock</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleFullscreenMode}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/80 hover:text-white transition-all cursor-pointer"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/80 hover:text-white transition-all cursor-pointer"
              title="Close Clock View"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center Real-Time Clock Display (Matching User Reference Image) */}
        <div className="flex flex-col items-center justify-center space-y-4 my-auto text-center">
          {/* Live Hours & Minutes Numerals */}
          <div className="flex items-baseline justify-center tracking-tight font-extrabold text-white leading-none text-[160px] sm:text-[230px] md:text-[290px] drop-shadow-[0_15px_35px_rgba(0,0,0,0.7)]">
            <span>{hours}</span>
            <span className="animate-pulse px-1 text-white/80">:</span>
            <span>{minutes}</span>
          </div>

          {/* Live Seconds & AM/PM Row */}
          <div className="flex items-center gap-4 text-white/70 font-mono font-bold text-lg sm:text-2xl pt-2">
            <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-xl text-white">
              {seconds}s
            </span>
            <span className="bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 px-3 py-1 rounded-xl uppercase">
              {ampm}
            </span>
          </div>

          {/* Live Day & Date Pill */}
          <div className="flex items-center gap-2 text-white/80 font-medium text-sm sm:text-base pt-3">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>
              {dayName}, {dateString}
            </span>
          </div>
        </div>

        {/* Bottom Bar Details */}
        <div className="w-full flex items-center justify-between text-xs text-white/50 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5" />
            <span>Timezone: {timeZoneName}</span>
          </div>

          <p className="hidden sm:block text-white/40 italic">
            Press ESC or click ✕ to return to Focus Canvas
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
