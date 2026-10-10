import React, { useState } from 'react';
import { X, PlayCircle, ListVideo, Link as LinkIcon } from 'lucide-react';

interface MediaPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_PLAYLIST = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Girl Radio' },
  { id: '5yx6BWlEVcY', title: 'Chillhop Radio' },
  { id: 'lTRiuFIWV54', title: 'Late Night Lofi' },
  { id: '4xDzrUhVKcg', title: 'Synthwave Radio' },
  { id: 'tfBVp0Zi2iE', title: 'Deep Focus Ambient' },
];

export const MediaPanel: React.FC<MediaPanelProps> = ({ isOpen, onClose }) => {
  const [syncedWithRoom, setSyncedWithRoom] = useState(false);
  const [currentMedia, setCurrentMedia] = useState<{type: 'video' | 'playlist', id: string}>({ type: 'video', id: PRESET_PLAYLIST[0].id });
  const [showPlaylist, setShowPlaylist] = useState(false);

  const handleCustomUrl = () => {
    const url = prompt('Enter a YouTube Video or Playlist URL:');
    if (!url) return;

    try {
      const urlObj = new URL(url);
      const list = urlObj.searchParams.get('list');
      if (list) {
        setCurrentMedia({ type: 'playlist', id: list });
        return;
      }
      const v = urlObj.searchParams.get('v');
      if (v) {
        setCurrentMedia({ type: 'video', id: v });
        return;
      }
      if (urlObj.hostname === 'youtu.be') {
        setCurrentMedia({ type: 'video', id: urlObj.pathname.slice(1) });
        return;
      }
    } catch (e) {
      if (url.length === 11) setCurrentMedia({ type: 'video', id: url });
      else if (url.startsWith('PL')) setCurrentMedia({ type: 'playlist', id: url });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Click outside backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-transparent"
      />
      {/* Modal Card - Centered on screen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-md bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 sm:p-5 shadow-2xl text-white font-sans space-y-3 transition-all animate-fade-in"
      >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white tracking-wide">Media Player</h4>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCustomUrl}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            title="Add Custom YouTube URL or Playlist"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Custom</span>
          </button>
          <button
            onClick={() => setShowPlaylist(!showPlaylist)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
              showPlaylist ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <ListVideo className="w-3.5 h-3.5" />
            <span>Playlist</span>
          </button>
          <button onClick={onClose} className="text-white/50 hover:text-white p-1 rounded-md">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Playlist Selector Dropdown (Absolute Positioning to overlay video if needed, or just standard flow) */}
      {showPlaylist && (
        <div className="bg-[#121417] border border-white/10 rounded-xl p-2 space-y-1 mb-2 max-h-40 overflow-y-auto custom-scrollbar">
          {PRESET_PLAYLIST.map((video) => (
            <button
              key={video.id}
              onClick={() => {
                setCurrentMedia({ type: 'video', id: video.id });
                setShowPlaylist(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                currentMedia.id === video.id
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              <PlayCircle className={`w-3.5 h-3.5 ${currentMedia.id === video.id ? 'text-emerald-400' : 'text-white/50'}`} />
              <span className="truncate">{video.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Embed Container */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 group">
        <iframe
          className="w-full h-full"
          src={currentMedia.type === 'playlist' 
            ? `https://www.youtube.com/embed/videoseries?list=${currentMedia.id}&autoplay=1&rel=0&modestbranding=1`
            : `https://www.youtube.com/embed/${currentMedia.id}?autoplay=1&rel=0&modestbranding=1`
          }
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
    </div>
  );
};
