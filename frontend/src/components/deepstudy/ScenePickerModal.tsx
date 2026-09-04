import React, { useState } from 'react';
import { ModalShell } from './ModalShell';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '../../styles/DeepStudyTokens';
import {
  Sun,
  Image as ImageIcon,
  CloudRain,
  CloudLightning,
  Snowflake,
  Flower2,
  Leaf,
  XCircle,
  Video,
  UploadCloud,
  Droplets,
} from 'lucide-react';

interface ScenePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSceneId: string;
  onSelectScene: (scene: FocusScene) => void;
  sceneBrightness: number;
  onChangeBrightness: (val: number) => void;
  sceneBlur: number;
  onChangeBlur: (val: number) => void;
  selectedWeather?: string;
  onSelectWeather?: (weatherId: string) => void;
  onOpenPlusModal?: () => void;
}

export const WEATHER_OPTIONS = [
  { id: 'none', label: 'None', icon: XCircle },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'heavy-rain', label: 'Heavy Rain', icon: CloudLightning },
  { id: 'snow', label: 'Snow', icon: Snowflake },
  { id: 'cherry-blossom', label: 'Cherry Blossom', icon: Flower2 },
  { id: 'autumn-leaves', label: 'Autumn Leaves', icon: Leaf },
];

export const ScenePickerModal: React.FC<ScenePickerModalProps> = ({
  isOpen,
  onClose,
  currentSceneId,
  onSelectScene,
  sceneBrightness,
  onChangeBrightness,
  sceneBlur,
  onChangeBlur,
  selectedWeather = 'none',
  onSelectWeather,
  onOpenPlusModal,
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
        <div className="flex items-center gap-6 pr-4 text-xs text-white/60">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-white/60" />
            <input
              type="range"
              min="20"
              max="100"
              value={sceneBrightness}
              onChange={(e) => onChangeBrightness(Number(e.target.value))}
              className="w-20 accent-white cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-white/60" />
            <input
              type="range"
              min="0"
              max="20"
              value={sceneBlur}
              onChange={(e) => onChangeBlur(Number(e.target.value))}
              className="w-20 accent-white cursor-pointer"
            />
          </div>
        </div>
      }
    >
      <div className="space-y-6 select-none font-sans">
        {/* Main Tab Pill */}
        <div className="flex justify-center">
          <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setMainTab('background')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${
                mainTab === 'background' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Background</span>
            </button>
            <button
              onClick={() => setMainTab('weather')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${
                mainTab === 'weather' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <CloudRain className="w-4 h-4" />
              <span>Weather</span>
            </button>
          </div>
        </div>

        {mainTab === 'background' ? (
          <>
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

            {/* Scene Grid or Personalize */}
            {subTab === 'personalize' ? (
              <div 
                onClick={onOpenPlusModal}
                className="mt-4 flex flex-col items-center justify-center p-10 border-2 border-dashed border-white/20 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
              >
                <UploadCloud className="w-8 h-8 text-white/50 group-hover:text-white mb-4 transition-colors" />
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-semibold text-white">Bring your own photo</span>
                  <span className="text-[10px] font-bold bg-[#FFB800] text-black px-1.5 py-0.5 rounded-sm">Plus</span>
                </div>
                <span className="text-xs text-white/40">Images up to 10MB • Videos (MP4) up to 30MB</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1 scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {filteredScenes.map((scene) => {
                  const isSelected = scene.id === currentSceneId;
                  return (
                    <button
                      key={scene.id}
                      onClick={() => onSelectScene(scene)}
                      className={`relative aspect-video rounded-2xl overflow-hidden border-2 transition-all group cursor-pointer ${
                        isSelected ? 'border-white ring-2 ring-white/30 shadow-lg' : 'border-white/10 hover:border-white/40'
                      }`}
                    >
                      <img
                        src={scene.thumbnail}
                        alt={scene.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end justify-between p-3">
                        <span className="text-xs font-semibold text-white">{scene.title}</span>
                        {scene.type === 'motion' && (
                          <div className="p-1 rounded-full bg-black/40 text-white/90 backdrop-blur-xs">
                            <Video className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Weather Selection Grid Matching Reference Screenshot (Scrollbar hidden) */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 max-h-[380px] overflow-y-auto pr-1 scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {WEATHER_OPTIONS.map((item) => {
              const IconComp = item.icon;
              const isSelected = selectedWeather === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (onSelectWeather) onSelectWeather(item.id);
                  }}
                  className={`flex flex-col items-center justify-center p-8 rounded-2xl border-2 transition-all cursor-pointer bg-[#141619]/90 hover:bg-[#1a1d22] ${
                    isSelected
                      ? 'border-white ring-2 ring-white/30 shadow-xl bg-white/10'
                      : 'border-white/10 hover:border-white/30 text-white/70 hover:text-white'
                  }`}
                >
                  <IconComp className="w-8 h-8 mb-3 text-white" />
                  <span className="text-sm font-bold text-white">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
