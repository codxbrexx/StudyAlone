import { create } from 'zustand';
import { audioEngine } from '@/utils/audioSynthesizer';

export type SoundCategory = 'Nature' | 'Noise' | 'Ambience' | 'ASMR';

export interface SoundItem {
  id: string;
  name: string;
  emoji: string;
  isPremium?: boolean;
  category: SoundCategory;
}

export const WHITE_NOISE_SOUNDS: SoundItem[] = [
  // Free Sounds
  { id: 'rain', name: 'Rain', emoji: '🌧️', isPremium: false, category: 'Nature' },
  { id: 'birds', name: 'Birds', emoji: '🐦', isPremium: false, category: 'Nature' },
  { id: 'bubbles', name: 'Bubbles', emoji: '🫧', isPremium: false, category: 'Ambience' },
  { id: 'farm', name: 'Farm', emoji: '🐓', isPremium: false, category: 'Nature' },
  { id: 'campfire', name: 'Campfire', emoji: '🔥', isPremium: false, category: 'Nature' },

  // Locked / Pro Sounds
  { id: 'night', name: 'Night', emoji: '🌙', isPremium: true, category: 'Nature' },
  { id: 'thunder', name: 'Thunder', emoji: '⚡', isPremium: true, category: 'Nature' },
  { id: 'tractor', name: 'Tractor', emoji: '🚜', isPremium: true, category: 'Ambience' },
  { id: 'water', name: 'Water', emoji: '💦', isPremium: true, category: 'Nature' },
  { id: 'ocean', name: 'Ocean', emoji: '🌊', isPremium: true, category: 'Nature' },

  { id: 'brown-noise', name: 'Brown Noise', emoji: '🤎', isPremium: true, category: 'Noise' },
  { id: 'pink-noise', name: 'Pink Noise', emoji: '🩷', isPremium: true, category: 'Noise' },
  { id: 'white-noise', name: 'White Noise', emoji: '🤍', isPremium: true, category: 'Noise' },
  { id: 'pencil', name: 'Pencil', emoji: '✏️', isPremium: true, category: 'ASMR' },
  { id: 'mouse', name: 'Mouse', emoji: '🖱️', isPremium: true, category: 'ASMR' },

  { id: 'keyboard', name: 'Keyboard', emoji: '⌨️', isPremium: true, category: 'ASMR' },
  { id: 'paper', name: 'Paper', emoji: '📝', isPremium: true, category: 'ASMR' },
  { id: 'airplane', name: 'Airplane', emoji: '✈️', isPremium: true, category: 'Ambience' },
  { id: 'city', name: 'City', emoji: '🏙️', isPremium: true, category: 'Ambience' },
  { id: 'cafe', name: 'Cafe', emoji: '☕', isPremium: true, category: 'Ambience' },

  { id: 'train', name: 'Train', emoji: '🚆', isPremium: true, category: 'Ambience' },
  { id: 'wind', name: 'Wind', emoji: '💨', isPremium: true, category: 'Nature' },
];

interface SoundState {
  isMasterOn: boolean;
  masterVolume: number;
  activeSoundIds: string[];
  soundVolumes: Record<string, number>;
  toggleMaster: () => void;
  setMasterVolume: (vol: number) => void;
  toggleSound: (id: string) => void;
  setSoundVolume: (id: string, vol: number) => void;
  stopAll: () => void;
}

// Load initial persisted state from localStorage if present
const getInitialSoundState = () => {
  try {
    const saved = localStorage.getItem('white-noise-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        isMasterOn: parsed.isMasterOn ?? true,
        masterVolume: parsed.masterVolume ?? 80,
        activeSoundIds: parsed.activeSoundIds || [],
        soundVolumes: parsed.soundVolumes || {},
      };
    }
  } catch {}
  return {
    isMasterOn: true,
    masterVolume: 80,
    activeSoundIds: [],
    soundVolumes: {},
  };
};

const saveSoundState = (state: { isMasterOn: boolean; masterVolume: number; activeSoundIds: string[]; soundVolumes: Record<string, number> }) => {
  try {
    localStorage.setItem('white-noise-settings', JSON.stringify({
      isMasterOn: state.isMasterOn,
      masterVolume: state.masterVolume,
      activeSoundIds: state.activeSoundIds,
      soundVolumes: state.soundVolumes,
    }));
  } catch {}
};

const initial = getInitialSoundState();

export const useSoundStore = create<SoundState>((set, get) => ({
  isMasterOn: initial.isMasterOn,
  masterVolume: initial.masterVolume,
  activeSoundIds: initial.activeSoundIds,
  soundVolumes: initial.soundVolumes,

  toggleMaster: () => {
    const nextMute = !get().isMasterOn;
    set({ isMasterOn: nextMute });
    audioEngine.setMasterMute(!nextMute);
    saveSoundState({
      isMasterOn: nextMute,
      masterVolume: get().masterVolume,
      activeSoundIds: get().activeSoundIds,
      soundVolumes: get().soundVolumes,
    });
  },

  setMasterVolume: (vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol));
    set({ masterVolume: clamped });
    audioEngine.setMasterVolume(clamped / 100);
    saveSoundState({
      isMasterOn: get().isMasterOn,
      masterVolume: clamped,
      activeSoundIds: get().activeSoundIds,
      soundVolumes: get().soundVolumes,
    });
  },

  toggleSound: (id: string) => {
    const current = get().activeSoundIds;
    const isPlaying = current.includes(id);
    let nextActive: string[];

    if (isPlaying) {
      audioEngine.stopSound(id);
      nextActive = current.filter((sId) => sId !== id);
    } else {
      const vol = get().soundVolumes[id] ?? 70;
      audioEngine.playSound(id, vol / 100);
      nextActive = [...current, id];
    }

    set({ activeSoundIds: nextActive });
    saveSoundState({
      isMasterOn: get().isMasterOn,
      masterVolume: get().masterVolume,
      activeSoundIds: nextActive,
      soundVolumes: get().soundVolumes,
    });
  },

  setSoundVolume: (id: string, vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol));
    const nextVolumes = { ...get().soundVolumes, [id]: clamped };
    set({ soundVolumes: nextVolumes });
    if (get().activeSoundIds.includes(id)) {
      audioEngine.setVolume(id, clamped / 100);
    }
    saveSoundState({
      isMasterOn: get().isMasterOn,
      masterVolume: get().masterVolume,
      activeSoundIds: get().activeSoundIds,
      soundVolumes: nextVolumes,
    });
  },

  stopAll: () => {
    audioEngine.stopAll();
    set({ activeSoundIds: [] });
    saveSoundState({
      isMasterOn: get().isMasterOn,
      masterVolume: get().masterVolume,
      activeSoundIds: [],
      soundVolumes: get().soundVolumes,
    });
  },
}));
