import React, { useState } from 'react';
import { Music, X } from 'lucide-react';

interface MediaPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MediaPanel: React.FC<MediaPanelProps> = ({ isOpen, onClose }) => {
  const [syncedWithRoom, setSyncedWithRoom] = useState(false);
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/embed/jfKfPfyJRdk');

  if (!isOpen) return null;

  return (
    <div className="absolute bottom-[88px] left-6 z-40 w-80 bg-[#0c0c0e]/95 border border-white/10 rounded-2xl p-4 shadow-2xl backdrop-blur-xl text-white font-sans space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white tracking-wide">YouTube</h4>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const newUrl = prompt('Enter YouTube Embed URL or Video ID:', videoUrl);
              if (newUrl) setVideoUrl(newUrl);
            }}
            className="flex items-center gap-1 text-xs text-white/60 hover:text-white transition-colors"
          >
            <Music className="w-3 h-3" />
            <span>Change</span>
          </button>
          <button onClick={onClose} className="text-white/50 hover:text-white p-1 rounded-md">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Embed Container */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 group">
        <iframe
          className="w-full h-full"
          src={videoUrl}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      {/* Footer Sync Option */}
      <div className="flex items-center gap-2 text-xs text-white/70 pt-1">
        <input
          type="checkbox"
          id="sync-music"
          checked={syncedWithRoom}
          onChange={(e) => setSyncedWithRoom(e.target.checked)}
          className="w-3.5 h-3.5 rounded border-white/20 bg-white/10 text-white focus:ring-0 cursor-pointer accent-emerald-500"
        />
        <label htmlFor="sync-music" className="cursor-pointer select-none">
          Sync music with room
        </label>
      </div>
    </div>
  );
};
