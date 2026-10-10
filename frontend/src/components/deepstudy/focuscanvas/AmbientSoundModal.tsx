import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSoundStore, WHITE_NOISE_SOUNDS, type SoundItem } from '@/store/useSoundStore';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '@/styles/DeepStudyTokens';
import { useEntitlement } from '@/hooks/useEntitlement';
import {
  Lock,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Music,
  ImageIcon,
  UploadCloud,
  Check,
} from 'lucide-react';

interface AmbientSoundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScene?: (scene: FocusScene) => void;
  currentSceneId?: string;
  onOpenCheckout?: (plan?: 'plus' | 'pro' | 'lifetime') => void;
}

export const AmbientSoundModal: React.FC<AmbientSoundModalProps> = ({
  isOpen,
  onClose,
  onSelectScene,
  currentSceneId,
  onOpenCheckout,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'sounds' | 'scenes'>('sounds');

  const hasAllSounds = useEntitlement('sounds.all');
  const hasCustomScenes = useEntitlement('scenes.custom');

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

  const handleUpgradePrompt = () => {
    if (onOpenCheckout) {
      onOpenCheckout('plus');
    } else {
      navigate('/plans');
    }
  };

  const handleSoundClick = (sound: SoundItem) => {
    if (isSoundLocked(sound)) {
      handleUpgradePrompt();
      return;
    }
    toggleSound(sound.id);
  };

  const handleSliderChange = (sound: SoundItem, newVol: number) => {
    if (isSoundLocked(sound)) {
      handleUpgradePrompt();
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

  const handleSceneClick = (scene: FocusScene) => {
    if (scene.isPremium && !hasCustomScenes) {
      handleUpgradePrompt();
      return;
    }
    if (onSelectScene) {
      onSelectScene(scene);
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-transparent">
      <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-2xl bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl overflow-hidden text-white font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#343435] bg-[#282829]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Music className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Ambient Sound &amp; Scenes</h2>
              <p className="text-xs text-neutral-400">Curated audio atmospheres and focus backgrounds</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Master Sound Switch */}
            <button
              type="button"
              onClick={toggleMaster}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                isMasterOn
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-[#343435] border-transparent text-neutral-400'
              }`}
            >
              {isMasterOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isMasterOn ? 'Audio On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#343435] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#343435] bg-[#1e1e1f]">
          <button
            type="button"
            onClick={() => setActiveTab('sounds')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'sounds'
                ? 'border-indigo-500 text-white font-bold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Soundscapes</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('scenes')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'scenes'
                ? 'border-indigo-500 text-white font-bold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Visual Scenes</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'sounds' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>{hasAllSounds ? 'All soundscapes unlocked' : 'Free tier includes 5 starter sounds'}</span>
                {!hasAllSounds && (
                  <button
                    type="button"
                    onClick={handleUpgradePrompt}
                    className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Unlock All (Plus)</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {WHITE_NOISE_SOUNDS.map((sound) => {
                  const locked = isSoundLocked(sound);
                  const isPlaying = activeSoundIds.includes(sound.id) && isMasterOn;
                  const currentVol = isPlaying ? (soundVolumes[sound.id] ?? 70) : 0;

                  return (
                    <div
                      key={sound.id}
                      className={`relative flex flex-col justify-between p-3 rounded-xl border transition-all select-none ${
                        isPlaying
                          ? 'bg-[#282829] border-indigo-500/50 shadow-md ring-1 ring-indigo-500/30'
                          : 'bg-[#282829] border-[#343435] hover:border-neutral-600'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSoundClick(sound)}
                        className="flex items-center justify-between w-full cursor-pointer group"
                      >
                        <span className="text-xl">{sound.emoji}</span>
                        <div className="flex items-center gap-1">
                          {locked && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                              <Lock className="w-2.5 h-2.5" />
                              <span>Plus</span>
                            </span>
                          )}
                          {isPlaying && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          )}
                        </div>
                      </button>

                      <div className="mt-2">
                        <span className="text-xs font-semibold text-white truncate block">
                          {sound.name}
                        </span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={currentVol}
                          onChange={(e) => handleSliderChange(sound, Number(e.target.value))}
                          disabled={locked}
                          className="w-full mt-2 h-1 bg-[#343435] rounded-lg appearance-none cursor-pointer accent-indigo-400 disabled:opacity-40"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeSoundIds.length > 0 && (
                <div className="flex items-center justify-between pt-3 border-t border-[#343435] text-xs">
                  <span className="text-neutral-400">
                    Playing: {activeSoundIds.length} active sound{activeSoundIds.length > 1 ? 's' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={stopAll}
                    className="text-red-400 hover:text-red-300 font-semibold cursor-pointer"
                  >
                    Stop All
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Immersive study backgrounds</span>
                {!hasCustomScenes && (
                  <button
                    type="button"
                    onClick={handleUpgradePrompt}
                    className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Upload Custom (Plus)</span>
                  </button>
                )}
              </div>

              {/* Custom Upload Card */}
              <div
                onClick={hasCustomScenes ? undefined : handleUpgradePrompt}
                className={`flex items-center justify-between p-4 rounded-xl border border-dashed transition-colors ${
                  hasCustomScenes
                    ? 'border-indigo-500/40 bg-indigo-500/5 cursor-pointer hover:bg-indigo-500/10'
                    : 'border-[#343435] bg-[#282829] cursor-pointer hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#343435] flex items-center justify-center text-neutral-300">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-2">
                      <span>Bring Your Own Scene</span>
                      {!hasCustomScenes && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Plus</span>
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] text-neutral-400">Upload high-resolution desktop wallpapers or looping video</p>
                  </div>
                </div>
              </div>

              {/* Grid of Scenes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEFAULT_FOCUS_SCENES.slice(0, 8).map((scene) => {
                  const isSelected = scene.id === currentSceneId;
                  const isLocked = Boolean(scene.isPremium && !hasCustomScenes);

                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleSceneClick(scene)}
                      className={`relative aspect-video rounded-xl overflow-hidden border-2 text-left transition-all group cursor-pointer ${
                        isSelected
                          ? 'border-indigo-500 ring-1 ring-indigo-500/50 shadow-lg'
                          : 'border-[#343435] hover:border-neutral-600'
                      }`}
                    >
                      <img
                        src={scene.thumbnail}
                        alt={scene.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/60 p-3 flex items-end justify-between">
                        <span className="text-xs font-semibold text-white truncate">{scene.title}</span>
                        {isLocked ? (
                          <div className="p-1 rounded-md bg-amber-500 text-black">
                            <Lock className="w-3 h-3" />
                          </div>
                        ) : isSelected ? (
                          <div className="p-1 rounded-full bg-emerald-500 text-white">
                            <Check className="w-3 h-3" />
                          </div>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
