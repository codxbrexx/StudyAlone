import React, { useMemo, useState } from 'react';
import {
  useSoundStore,
  WHITE_NOISE_SOUNDS,
  type SoundItem,
  type SoundCategory,
} from '@/store/useSoundStore';
import { Lock, X } from 'lucide-react';
import { useEntitlement } from '@/hooks/useEntitlement';

const CATEGORIES: (SoundCategory | 'All')[] = ['All', 'Nature', 'Noise', 'Ambience', 'ASMR'];

interface WhiteNoisesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPlusModal?: () => void;
}

export const WhiteNoisesModal: React.FC<WhiteNoisesModalProps> = ({
  isOpen,
  onClose,
  onOpenPlusModal,
}) => {
  const hasAllSounds = useEntitlement('sounds.all');
  const [activeCategory, setActiveCategory] = useState<SoundCategory | 'All'>('All');
  const {
    isMasterOn,
    toggleMaster,
    activeSoundIds,
    toggleSound,
    soundVolumes,
    setSoundVolume,
    stopAll,
  } = useSoundStore();

  const visibleSounds = useMemo(
    () =>
      activeCategory === 'All'
        ? WHITE_NOISE_SOUNDS
        : WHITE_NOISE_SOUNDS.filter((s) => s.category === activeCategory),
    [activeCategory],
  );

  if (!isOpen) return null;

  const isSoundLocked = (sound: SoundItem) => Boolean(sound.isPremium && !hasAllSounds);

  const handleTileClick = (sound: SoundItem) => {
    if (isSoundLocked(sound)) {
      if (onOpenPlusModal) onOpenPlusModal();
      return;
    }
    toggleSound(sound.id);
  };

  const handleSliderChange = (sound: SoundItem, newVol: number) => {
    if (isSoundLocked(sound)) {
      if (onOpenPlusModal) onOpenPlusModal();
      return;
    }

    const isPlaying = activeSoundIds.includes(sound.id);
    setSoundVolume(sound.id, newVol);

    if (newVol > 0 && !isPlaying) {
      toggleSound(sound.id);
    } else if (newVol === 0 && isPlaying) {
      toggleSound(sound.id);
    }
  };

  const activeSoundItems = WHITE_NOISE_SOUNDS.filter((s) => activeSoundIds.includes(s.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Click outside backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-transparent" />
      {/* Modal Card - Centered on screen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-[400px] sm:w-[560px] max-w-[calc(100vw-2rem)] bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 sm:p-6 shadow-2xl text-white select-none transition-all animate-fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">Ambient Sounds</h2>
            <p className="text-xs text-white/40 mt-0.5">Mix sounds to build your own focus atmosphere</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Toggle Switch Pill */}
            <button
              type="button"
              onClick={toggleMaster}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isMasterOn ? 'bg-white' : 'bg-[#343435]'
              }`}
              title={isMasterOn ? 'Mute all sounds' : 'Enable sounds'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isMasterOn ? 'translate-x-5 bg-[#1e1e1f]' : 'translate-x-0 bg-white/70'
                }`}
              />
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 mb-4 px-1 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-white text-[#1e1e1f]'
                  : 'bg-[#282829] text-white/60 hover:text-white hover:bg-[#343435] border border-[#343435]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Detailed Sound Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 py-1 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
          {visibleSounds.map((sound) => {
            const isPlaying = activeSoundIds.includes(sound.id) && isMasterOn;
            const currentVol = isPlaying ? (soundVolumes[sound.id] ?? 70) : 0;
            const locked = isSoundLocked(sound);

            return (
              <div
                key={sound.id}
                className={`relative flex flex-col rounded-2xl p-3 transition-all select-none ${
                  isPlaying
                    ? 'bg-[#282829] border border-white/25 shadow-md'
                    : 'bg-[#232324] hover:bg-[#282829] border border-[#343435]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleTileClick(sound)}
                  title={`${sound.name} ${sound.isPremium ? '(Plus)' : ''}`}
                  className="flex items-center gap-2.5 w-full cursor-pointer group text-left"
                >
                  <span className="text-2xl shrink-0 filter drop-shadow-md group-hover:scale-110 transition-transform">
                    {sound.emoji}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-white truncate">{sound.name}</span>
                    <span className="text-[10px] text-white/40 uppercase tracking-wide">{sound.category}</span>
                  </div>

                  {locked && (
                    <div className="ml-auto shrink-0 bg-white/10 text-white/70 p-1 rounded-md">
                      <Lock className="w-3 h-3 stroke-[2.5]" />
                    </div>
                  )}
                </button>

                {/* Volume Slider */}
                <div className="w-full pt-2.5">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={currentVol}
                    onChange={(e) => handleSliderChange(sound, Number(e.target.value))}
                    className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                    title={`${sound.name} Volume: ${currentVol}%`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Sound Mix Footer Drawer */}
        {activeSoundItems.length > 0 && (
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
            <span className="text-[11px] font-semibold text-white/60">
              Active: {activeSoundItems.map((s) => s.emoji).join(' ')} ({activeSoundItems.length})
            </span>
            <button
              type="button"
              onClick={stopAll}
              className="text-[11px] text-red-400 hover:text-red-300 transition-colors font-semibold cursor-pointer"
            >
              Stop All
            </button>
          </div>
        )}
        </div>
    </div>
  );
};
