import React, { useState } from 'react';
import { 
  Volume2, 
  Image as ImageIcon, 
  VideoOff, 
  MicOff, 
  MonitorUp, 
  MoreHorizontal, 
  MessageSquare, 
  Send 
} from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export const StreamControlBar = () => {
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);
  
  const [showChatInput, setShowChatInput] = useState(false);
  const [draft, setDraft] = useState('');

  if (!activeRoom) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft.trim());
    setDraft('');
    setShowChatInput(false);
  };

  const handleNotImplemented = () => {
    toast.info('This feature is coming soon!');
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-40">
      
      {/* Floating Chat Input Popover */}
      <AnimatePresence>
        {showChatInput && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="w-[400px]"
          >
            <form onSubmit={handleSend} className="relative w-full shadow-2xl">
              <input
                type="text"
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask anything..."
                className="w-full h-12 pl-5 pr-12 rounded-2xl bg-[#1a1412] border border-white/10 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/20 focus:bg-[#201815] transition-all shadow-xl"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="absolute right-2 top-2 w-8 h-8 flex items-center justify-center text-white hover:text-white bg-white/10 rounded-xl transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stream Control Pill */}
      <div className="h-[52px] bg-black/25 backdrop-blur-xl rounded-full border border-white/5 flex items-center px-2 shadow-2xl pointer-events-auto">
        
        {/* Avatar + Title */}
        <div className="flex items-center gap-3 pl-2 pr-2">
          {activeRoom.host?.picture ? (
            <img src={activeRoom.host.picture} alt="Host" className="w-8 h-8 rounded-full border border-white/10" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs border border-white/10">
              {activeRoom.host?.name?.[0]?.toUpperCase() || 'H'}
            </div>
          )}
          <span className="text-white/90 font-medium text-[13px] w-40 truncate">
            {activeRoom.name}
          </span>
        </div>
        
        {/* General Settings */}
        <div className="flex items-center gap-1 pl-1">
          <button onClick={handleNotImplemented} className="p-2.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <Volume2 size={18} />
          </button>
          <button onClick={handleNotImplemented} className="p-2.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <ImageIcon size={18} />
          </button>
          <button onClick={handleNotImplemented} className="p-2.5 hover:bg-white/10 rounded-full transition-colors">
            <div className="w-4 h-4 rounded-full bg-[#d0a786] border-2 border-white/80" />
          </button>
        </div>
        
        <div className="w-px h-5 bg-white/10 mx-2" />

        {/* AV Controls */}
        <div className="flex items-center gap-1">
          <button onClick={handleNotImplemented} className="p-2.5 text-rose-400 hover:bg-rose-400/20 rounded-full transition-colors">
            <VideoOff size={18} />
          </button>
          <button onClick={handleNotImplemented} className="p-2.5 text-rose-400 hover:bg-rose-400/20 rounded-full transition-colors">
            <MicOff size={18} />
          </button>
          <button onClick={handleNotImplemented} className="p-2.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <MonitorUp size={18} />
          </button>
        </div>

        <div className="w-px h-5 bg-white/10 mx-2" />

        {/* Chat & More */}
        <div className="flex items-center gap-1 pr-1">
          <button 
            onClick={() => setShowChatInput(!showChatInput)} 
            className={`p-2.5 rounded-full transition-colors ${showChatInput ? 'bg-white text-black' : 'text-white/80 hover:text-white hover:bg-white/10'}`}
          >
            <MessageSquare size={18} />
          </button>
          <button onClick={handleNotImplemented} className="p-2.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>

      </div>
    </div>
  );
};
