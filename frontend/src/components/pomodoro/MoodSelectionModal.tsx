import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Flame, Smile, Frown, Coffee } from 'lucide-react';

interface MoodSelectionModalProps {
  show: boolean;
  onSelect: (m: string) => void;
  onClose?: () => void;
}

export function MoodSelectionModal({ show, onSelect, onClose }: MoodSelectionModalProps) {
  const moods = [
    {
      id: 'great',
      label: 'On Fire',
      icon: Flame,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      border: 'hover:border-orange-500/50',
    },
    {
      id: 'good',
      label: 'Good',
      icon: Smile,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'hover:border-emerald-500/50',
    },
    {
      id: 'distracted',
      label: 'Distracted',
      icon: Frown,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      border: 'hover:border-purple-500/50',
    },
    {
      id: 'tired',
      label: 'Tired',
      icon: Coffee,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      border: 'hover:border-blue-500/50',
    },
  ];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => (onClose ? onClose() : onSelect('good'))}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="w-full max-w-md relative overflow-hidden rounded-2xl border border-[#343435] bg-[#1e1e1f] shadow-2xl p-6 sm:p-7 text-center"
          >
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-bold text-white tracking-tight mb-1">Session Complete!</h2>
            <p className="text-xs text-white/50 mb-6">
              How was your focus during this pomodoro?
            </p>

            <div className="grid grid-cols-2 gap-3">
              {moods.map((m, index) => (
                <motion.button
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.04 }}
                  onClick={() => onSelect(m.id)}
                  className="group relative flex flex-col items-center justify-center gap-2.5 p-4 rounded-xl border border-[#343435] bg-[#242426] hover:bg-[#2c2c2f] hover:border-white/20 transition-all duration-200 cursor-pointer active:scale-[0.98]"
                >
                  <div
                    className={`p-2.5 rounded-lg ${m.bg} group-hover:scale-105 transition-transform duration-200`}
                  >
                    <m.icon className={`w-5 h-5 ${m.color}`} />
                  </div>
                  <span className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                    {m.label}
                  </span>
                </motion.button>
              ))}
            </div>

            <button
              onClick={() => (onClose ? onClose() : onSelect('good'))}
              className="mt-5 text-xs text-white/40 hover:text-white/70 transition-colors cursor-pointer"
            >
              Skip feedback
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
