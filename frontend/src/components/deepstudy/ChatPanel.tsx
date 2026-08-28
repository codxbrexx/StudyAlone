import React, { useState } from 'react';
import { Send, Users, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'You',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');
  };

  return (
    <div className="absolute bottom-20 right-6 z-40 w-80 h-96 bg-[#0b0b0d]/95 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white font-sans flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <h4 className="text-sm font-bold text-white tracking-wide">Chat</h4>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-white/50">
            <Users className="w-3.5 h-3.5" />
            <span>1 members</span>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white p-1 rounded-md">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-2">
            <p className="text-xs text-white/60">Study together with your friends!</p>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Room link copied!');
                }}
                className="bg-white/10 hover:bg-white/20 border border-white/10 px-3 py-1.5 rounded-lg text-white font-semibold"
              >
                Share your room
              </button>
              <span className="text-[10px] text-white/40">OR</span>
              <button
                onClick={() => alert('Find room clicked!')}
                className="bg-white/10 hover:bg-white/20 border border-white/10 px-3 py-1.5 rounded-lg text-white font-semibold"
              >
                Find a room
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="space-y-1 text-xs">
              <div className="flex justify-between text-[10px] text-white/40">
                <span className="font-bold text-white/80">{msg.sender}</span>
                <span>{msg.time}</span>
              </div>
              <p className="bg-white/10 rounded-lg p-2 text-white/90">{msg.text}</p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 pt-2 border-t border-white/10">
        <input
          type="text"
          placeholder="Type a message..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 text-white/60 hover:text-white disabled:opacity-30 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
