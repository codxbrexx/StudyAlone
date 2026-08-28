import React from 'react';
import { X } from 'lucide-react';
import { TaskManager } from '../TaskManager';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm font-sans text-white select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header matching Image 2 */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Tasks</h2>

          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body without scrollbars */}
        <div className="px-6 pb-6 overflow-y-auto max-h-[calc(85vh-70px)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <TaskManager />
        </div>
      </div>
    </div>
  );
};
