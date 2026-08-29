export type FocusScene = {
  id: string;
  title: string;
  type: 'still' | 'weather' | 'motion';
  src: string;
  thumbnail: string;
  isPremium?: boolean;
};

export const DEFAULT_FOCUS_SCENES: FocusScene[] = [
  // Stills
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
  {
    id: 'cozy-library',
    title: 'Cozy Dark Library',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'misty-forest',
    title: 'Misty Pine Forest',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cyberpunk-rain',
    title: 'Cyberpunk Rain City',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'zen-garden',
    title: 'Zen Bamboo Studio',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'sunset-mountains',
    title: 'Alpine Sunset',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'deep-cosmos',
    title: 'Starry Cosmos',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'aesthetic-coffee',
    title: 'Cozy Cafe Corner',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'neon-tokyo',
    title: 'Neon Tokyo Night',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=400&q=80',
  },

  // Motion Videos
  {
    id: 'motion-ocean-waves',
    title: 'Calm Ocean Shore',
    type: 'motion',
    src: 'https://vjs.zencdn.net/v/oceans.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'motion-nature-flower',
    title: 'Blooming Nature',
    type: 'motion',
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'motion-lofi-room',
    title: 'Lo-Fi Night Desk',
    type: 'motion',
    src: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'motion-rain-window',
    title: 'Rain Drops Glass',
    type: 'motion',
    src: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'motion-fireplace',
    title: 'Warm Hearth Fire',
    type: 'motion',
    src: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'motion-clouds',
    title: 'Sunset Sky Clouds',
    type: 'motion',
    src: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=400&q=80',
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
