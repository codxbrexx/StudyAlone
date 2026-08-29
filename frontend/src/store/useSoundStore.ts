import { create } from 'zustand';
import { audioEngine } from '@/utils/audioSynthesizer';

export interface SoundItem {
  id: string;
  name: string;
  emoji: string;
  isPremium?: boolean;
}

export const WHITE_NOISE_SOUNDS: SoundItem[] = [
  // Free Sounds (Row 1)
  { id: 'rain', name: 'Rain', emoji: '🌧️', isPremium: false },
  { id: 'birds', name: 'Birds', emoji: '🐦', isPremium: false },
  { id: 'bubbles', name: 'Bubbles', emoji: '🫧', isPremium: false },
  { id: 'farm', name: 'Farm', emoji: '🐓', isPremium: false },
  { id: 'campfire', name: 'Campfire', emoji: '🔥', isPremium: false },

  // Locked / Premium Sounds (Row 2)
  { id: 'night', name: 'Night', emoji: '🌙', isPremium: true },
  { id: 'thunder', name: 'Thunder', emoji: '⚡', isPremium: true },
  { id: 'tractor', name: 'Tractor', emoji: '🚜', isPremium: true },
  { id: 'water', name: 'Water', emoji: '💦', isPremium: true },
  { id: 'ocean', name: 'Ocean', emoji: '🌊', isPremium: true },

  // Locked / Premium Sounds (Row 3)
  { id: 'brown-noise', name: 'Brown Noise', emoji: '🤎', isPremium: true },
  { id: 'pink-noise', name: 'Pink Noise', emoji: '🩷', isPremium: true },
  { id: 'white-noise', name: 'White Noise', emoji: '🤍', isPremium: true },
  { id: 'pencil', name: 'Pencil', emoji: '✏️', isPremium: true },
  { id: 'mouse', name: 'Mouse', emoji: '🖱️', isPremium: true },

  // Locked / Premium Sounds (Row 4)
  { id: 'keyboard', name: 'Keyboard', emoji: '⌨️', isPremium: true },
  { id: 'paper', name: 'Paper', emoji: '📝', isPremium: true },
  { id: 'airplane', name: 'Airplane', emoji: '✈️', isPremium: true },
  { id: 'city', name: 'City', emoji: '🏙️', isPremium: true },
  { id: 'cafe', name: 'Cafe', emoji: '☕', isPremium: true },

  // Locked / Premium Sounds (Row 5)
  { id: 'train', name: 'Train', emoji: '🚆', isPremium: true },
  { id: 'wind', name: 'Wind', emoji: '💨', isPremium: true },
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

export const useSoundStore = create<SoundState>((set, get) => ({
  isMasterOn: true,
  masterVolume: 80,
  activeSoundIds: [],
  soundVolumes: {},

  toggleMaster: () => {
    const nextMute = !get().isMasterOn;
    set({ isMasterOn: nextMute });
    audioEngine.setMasterMute(!nextMute);
  },

  setMasterVolume: (vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol));
    set({ masterVolume: clamped });
    audioEngine.setMasterVolume(clamped / 100);
  },

  toggleSound: (id: string) => {
    const current = get().activeSoundIds;
    const isPlaying = current.includes(id);

    if (isPlaying) {
      audioEngine.stopSound(id);
      set({ activeSoundIds: current.filter((sId) => sId !== id) });
    } else {
      const vol = get().soundVolumes[id] ?? 70;
      audioEngine.playSound(id, vol / 100);
      set({ activeSoundIds: [...current, id] });
    }
  },

  setSoundVolume: (id: string, vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol));
    set((state) => ({
      soundVolumes: { ...state.soundVolumes, [id]: clamped },
    }));
    if (get().activeSoundIds.includes(id)) {
      audioEngine.setVolume(id, clamped / 100);
    }
  },

  stopAll: () => {
    audioEngine.stopAll();
    set({ activeSoundIds: [] });
  },
}));
