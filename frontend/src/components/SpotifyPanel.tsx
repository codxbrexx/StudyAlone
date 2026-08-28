import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  ListMusic,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Track {
  name: string;
  album: {
    images: { url: string }[];
    name: string;
  };
  artists: { name: string }[];
  duration_ms: number;
  id: string;
}

interface PlaybackState {
  is_playing: boolean;
  item: Track | null;
  progress_ms: number;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function SpotifyPanel() {
  const [isConnected, setIsConnected] = useState(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isConnected) {
      fetchPlaybackState();
      interval = setInterval(fetchPlaybackState, 5000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  const checkConnection = async () => {
    try {
      const res = await axios.get(`${API_URL}/spotify/player`, { withCredentials: true });
      if (res.data.connected === false) {
        setIsConnected(false);
      } else {
        setIsConnected(true);
        if (res.data.item) {
          setPlaybackState(res.data);
        }
      }
    } catch (error) {
      console.error('Spotify check failed', error);
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaybackState = async () => {
    try {
      const res = await axios.get(`${API_URL}/spotify/player`, { withCredentials: true });
      if (res.data && res.data.item) {
        setPlaybackState(res.data);
      } else {
        setPlaybackState((prev) => (prev ? { ...prev, is_playing: false } : null));
      }
    } catch (error) {
      console.error('Fetch playback failed', error);
    }
  };

  const handleLogin = async () => {
    const width = 600;
    const height = 800;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    const authWindow = window.open(
      '',
      'SpotifyAuth',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    try {
      const res = await axios.get(`${API_URL}/spotify/login`, { withCredentials: true });
      if (authWindow) {
        authWindow.location.href = res.data.url;
      }

      const pollInterval = setInterval(async () => {
        try {
          const check = await axios.get(`${API_URL}/spotify/player`, { withCredentials: true });
          if (check.data.connected !== false) {
            clearInterval(pollInterval);
            setIsConnected(true);
            setPlaybackState(check.data.item ? check.data : null);
            toast.success('Spotify Connected Successfully!');
            fetchPlaybackState();
          }
        } catch {
          // Keep polling
        }
      }, 2000);

      setTimeout(() => clearInterval(pollInterval), 300000);
    } catch {
      if (authWindow) authWindow.close();
      toast.error('Failed to initialize Spotify login');
    }
  };

  const handlePlayPause = async () => {
    if (!playbackState) return;
    try {
      const endpoint = playbackState.is_playing ? 'pause' : 'play';
      await axios.put(`${API_URL}/spotify/${endpoint}`, {}, { withCredentials: true });
      setPlaybackState((prev) => (prev ? { ...prev, is_playing: !prev.is_playing } : null));
    } catch {
      toast.error('Premium required or no active device found');
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading)
    return (
      <div className="p-10 text-center animate-pulse text-white/50 text-xs font-semibold font-sans">
        Connecting to Spotify Services...
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6 p-4 md:p-6 pb-24 font-sans text-white"
    >
      {/* Hero Header Card */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <Music className="w-3.5 h-3.5 text-emerald-400" />
            <span>Focus Soundtrack</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Spotify Integration & Playback Control
          </h1>
          <p className="text-xs text-white/50 font-normal max-w-xl">
            Control your Spotify focus playlists directly while tracking work sessions.
          </p>
        </div>
        {isConnected && (
          <button
            onClick={() => {}}
            className="text-xs font-bold text-red-400 hover:bg-red-500/10 px-4 py-2.5 rounded-xl border border-red-500/20 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Disconnect Spotify
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!isConnected ? (
          <motion.div
            key="connect"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-10 sm:p-16 shadow-2xl text-center flex flex-col items-center justify-center max-w-xl mx-auto space-y-5"
          >
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 text-[#1DB954] border border-emerald-500/30 flex items-center justify-center">
              <Music className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-white">Soundtrack Your Deep Work</h2>
              <p className="text-xs text-white/50 font-normal leading-relaxed max-w-md mx-auto">
                Connect your Spotify Premium account to access playlists, control playback, and sync music with your focus timer.
              </p>
            </div>
            <button
              onClick={handleLogin}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold px-8 py-3.5 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <span>Connect Spotify Premium</span>
              <ExternalLink className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-white/40 font-normal">
              Requires Spotify Premium for live playback API controls.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Player Card */}
            <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Album Art */}
                <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden bg-white/5 border border-white/10 shadow-xl shrink-0 flex items-center justify-center">
                  {playbackState?.item?.album.images[0]?.url ? (
                    <img
                      src={playbackState.item.album.images[0].url}
                      alt="Album Art"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Music className="w-12 h-12 text-white/30" />
                  )}
                </div>

                {/* Controls & Track Info */}
                <div className="flex-1 min-w-0 space-y-5 text-center md:text-left w-full">
                  <div className="space-y-1">
                    {playbackState?.is_playing && (
                      <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-1">
                        Now Playing
                      </span>
                    )}
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
                      {playbackState?.item?.name || 'No Active Track'}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/60 font-semibold truncate">
                      {playbackState?.item?.artists.map((a) => a.name).join(', ') ||
                        'Open Spotify on your device to start playback'}
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 max-w-xl mx-auto md:mx-0">
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-1000 ease-linear rounded-full"
                        style={{
                          width: playbackState?.item
                            ? `${(playbackState.progress_ms / playbackState.item.duration_ms) * 100}%`
                            : '0%',
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-white/40 font-bold">
                      <span>{formatTime(playbackState?.progress_ms || 0)}</span>
                      <span>{formatTime(playbackState?.item?.duration_ms || 0)}</span>
                    </div>
                  </div>

                  {/* Playback Buttons */}
                  <div className="flex items-center justify-center md:justify-start gap-4">
                    <button
                      onClick={() => axios.post(`${API_URL}/spotify/prev`, {}, { withCredentials: true })}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <SkipBack className="w-5 h-5" />
                    </button>

                    <button
                      onClick={handlePlayPause}
                      className="p-4 rounded-2xl bg-white text-black hover:bg-white/90 shadow-lg transition-all cursor-pointer"
                    >
                      {playbackState?.is_playing ? (
                        <Pause className="w-6 h-6 fill-current text-black" />
                      ) : (
                        <Play className="w-6 h-6 fill-current text-black ml-0.5" />
                      )}
                    </button>

                    <button
                      onClick={() => axios.post(`${API_URL}/spotify/next`, {}, { withCredentials: true })}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <SkipForward className="w-5 h-5" />
                    </button>

                    <div className="hidden sm:flex items-center gap-3 ml-6 w-36">
                      <Volume2 className="w-4 h-4 text-white/40" />
                      <Slider defaultValue={[50]} max={100} step={1} className="cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Playlists Notice */}
            <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-6 shadow-2xl text-center space-y-2">
              <ListMusic className="w-6 h-6 text-white/80 mx-auto" />
              <h4 className="text-sm font-bold text-white">Custom Focus Playlists Sync</h4>
              <p className="text-xs text-white/50 font-normal max-w-md mx-auto">
                Playlists can be selected directly inside your Spotify app. Custom playlist syncing for deep work rooms will be automatically supported in upcoming releases.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
