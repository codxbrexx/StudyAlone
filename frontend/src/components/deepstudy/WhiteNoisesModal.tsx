import React from 'react';
import { useSoundStore, WHITE_NOISE_SOUNDS, type SoundItem } from '@/store/useSoundStore';
import { Lock, X } from 'lucide-react';
import { useEntitlement } from '@/hooks/useEntitlement';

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
  const {
    isMasterOn,
    toggleMaster,
    activeSoundIds,
    toggleSound,
    soundVolumes,
    setSoundVolume,
    stopAll,
  } = useSoundStore();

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
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Click outside backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-transparent pointer-events-auto" />
      <div className="absolute bottom-16 sm:bottom-24 left-2 sm:left-8 animate-fade-in pointer-events-auto">
        {/* Modal Card - Floating in bottom-left corner above dock */}
        <div className="relative w-[360px] sm:w-[420px] max-w-[calc(100vw-1rem)] bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 sm:p-6 shadow-2xl text-white select-none transition-all">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-5 px-1">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">White Noises</h2>

          <div className="flex items-center gap-3">
            {/* Toggle Switch Pill */}
            <button
              type="button"
              onClick={toggleMaster}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isMasterOn ? 'bg-blue-500' : 'bg-[#1E2430]'
              }`}
              title={isMasterOn ? 'Mute white noise' : 'Enable white noise'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isMasterOn ? 'translate-x-5' : 'translate-x-0 bg-white/70'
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

        {/* Adaptive Grid with Built-In Mini Volume Slider per Sound Tile */}
        <div className="grid grid-cols-3 min-[380px]:grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3.5 justify-items-center py-1 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
          {WHITE_NOISE_SOUNDS.map((sound) => {
            const isPlaying = activeSoundIds.includes(sound.id) && isMasterOn;
            const currentVol = isPlaying ? (soundVolumes[sound.id] ?? 70) : 0;

            return (
              <div
                key={sound.id}
                className={`relative flex flex-col items-center justify-between w-[56px] sm:w-[64px] h-[66px] sm:h-[72px] rounded-2xl p-1.5 sm:p-2 transition-all select-none ${
                  isPlaying
                    ? 'bg-[#161B26] border border-[#232B3E] ring-1 ring-white/30 shadow-md scale-[1.02]'
                    : 'bg-[#121620] hover:bg-[#161B26] border border-[#1E2430]'
                }`}
              >
                {/* Top Emoji Icon Area - Clickable */}
                <button
                  type="button"
                  onClick={() => handleTileClick(sound)}
                  title={`${sound.name} ${sound.isPremium ? '(Plus)' : ''}`}
                  className="flex-1 flex items-center justify-center w-full cursor-pointer group"
                >
                  <span className="text-2xl filter drop-shadow-md group-hover:scale-110 transition-transform">
                    {sound.emoji}
                  </span>

                  {/* Locked Badge Pill */}
                  {isSoundLocked(sound) && (
                    <div className="absolute top-1 right-1 bg-amber-400/90 text-slate-950 p-0.5 rounded-md shadow-xs">
                      <Lock className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* Bottom Volume Slider built directly into tile card */}
                <div className="w-full px-0.5 pt-1">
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
    </div>
  );
};
