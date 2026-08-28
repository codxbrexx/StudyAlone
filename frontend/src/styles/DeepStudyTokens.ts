export type FocusScene = {
  id: string;
  title: string;
  type: 'still' | 'weather' | 'motion';
  src: string;
  thumbnail: string;
  isPremium?: boolean;
};

export const DEFAULT_FOCUS_SCENES: FocusScene[] = [
  {
    id: 'room-sunlight',
    title: 'Warm Room Sunlight',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'daisy-sky',
    title: 'Daisy Sky',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'abstract-shapes',
    title: 'Minimal Geometric',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'pink-flowers',
    title: 'Soft Pink Blossom',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=400&q=80',
  },
];

export const DEEPSTUDY_TOKENS = {
  colors: {
    bgDark: '#08080a',
    modalDark: '#0e0e10',
    cardDark: '#141417',
    pillDark: 'rgba(255, 255, 255, 0.08)',
    pillDarkHover: 'rgba(255, 255, 255, 0.14)',
    borderSubtle: 'rgba(255, 255, 255, 0.1)',
    textPrimary: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    accentGreen: '#0e9f6e',
    accentGreenLight: '#a7f3d0',
    primaryButtonBg: '#ffffff',
    primaryButtonText: '#000000',
  },
};
