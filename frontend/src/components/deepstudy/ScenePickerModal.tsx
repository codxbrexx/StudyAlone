import React, { useState } from 'react';
import { ModalShell } from './ModalShell';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '../../styles/DeepStudyTokens';
import { Sun, Image as ImageIcon, CloudRain } from 'lucide-react';

interface ScenePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSceneId: string;
  onSelectScene: (scene: FocusScene) => void;
  sceneBrightness: number;
  onChangeBrightness: (val: number) => void;
}

export const ScenePickerModal: React.FC<ScenePickerModalProps> = ({
  isOpen,
  onClose,
  currentSceneId,
  onSelectScene,
  sceneBrightness,
  onChangeBrightness,
}) => {
  const [mainTab, setMainTab] = useState<'background' | 'weather'>('background');
  const [subTab, setSubTab] = useState<'motion' | 'stills' | 'personalize'>('stills');

  const filteredScenes = DEFAULT_FOCUS_SCENES.filter((s) => {
    if (subTab === 'stills') return s.type === 'still';
    if (subTab === 'motion') return s.type === 'motion';
    return true;
  });

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title="Set your focus scene"
      headerRight={
        <div className="flex items-center gap-2 pr-4 text-xs text-white/60">
          <Sun className="w-4 h-4 text-white/60" />
          <input
            type="range"
            min="20"
            max="100"
            value={sceneBrightness}
            onChange={(e) => onChangeBrightness(Number(e.target.value))}
            className="w-24 accent-white cursor-pointer"
          />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Main Tab Pill */}
        <div className="flex justify-center">
          <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setMainTab('background')}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
                mainTab === 'background' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Background</span>
            </button>
            <button
              onClick={() => setMainTab('weather')}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
                mainTab === 'weather' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span>Weather</span>
            </button>
          </div>
        </div>

        {/* Sub Tabs */}
        <div className="flex justify-center border-b border-white/10 pb-3 gap-12 text-xs font-semibold">
          {(['motion', 'stills', 'personalize'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSubTab(tab)}
              className={`capitalize transition-colors pb-1 border-b-2 -mb-[13px] ${
                subTab === tab ? 'border-white text-white font-bold' : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Scene Grid */}
        <div className="grid grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
          {filteredScenes.map((scene) => {
            const isSelected = scene.id === currentSceneId;
            return (
              <button
                key={scene.id}
                onClick={() => onSelectScene(scene)}
                className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all group ${
                  isSelected ? 'border-white ring-2 ring-white/30' : 'border-white/10 hover:border-white/40'
                }`}
              >
                <img
                  src={scene.thumbnail}
                  alt={scene.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                  <span className="text-xs font-semibold text-white">{scene.title}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};
