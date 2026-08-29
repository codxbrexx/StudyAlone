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
    id: 'modern-executive-desk',
    title: 'Modern Executive Office',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'scandinavian-studio',
    title: 'Nordic Light Studio',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'architectural-concrete',
    title: 'Minimalist Architectural Loft',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'clean-dual-monitor',
    title: 'Dual Display Workstation',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'corporate-skyline',
    title: 'Metropolitan Highrise View',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'dark-minimal-desk',
    title: 'Monochrome Tech Studio',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'zen-stone-courtyard',
    title: 'Zen Courtyard Studio',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'botanical-glasshouse',
    title: 'Sunlit Greenhouse Study',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'luxury-dark-suite',
    title: 'Executive Suite',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'glass-architecture-library',
    title: 'Modern Architectural Library',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'minimal-laptop-workspace',
    title: 'Clean Minimal Workspace',
    type: 'still',
    src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2000&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80',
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

  /**
   * Focus Room layer tokens. The room reuses the colours above — these only add the
   * geometry and translucency values the immersive room shell needs so no component
   * hardcodes its own rail/panel width. See index.css `.focusroom-glass`.
   */
  room: {
    background: '#07090C',
    overlay: 'rgba(5, 8, 12, 0.32)',
    panel: 'rgba(12, 15, 18, 0.72)',
    panelStrong: 'rgba(12, 15, 18, 0.88)',
    panelBorder: 'rgba(255, 255, 255, 0.1)',
    shadow: '0 10px 40px rgba(0, 0, 0, 0.24)',
    railWidth: 112,
    stackWidth: 340,
    safeArea: 20,
    radius: { sm: 10, md: 14, lg: 18 },
  },
};

/** Participant counts at which the rail changes rendering strategy. */
export const ROOM_RAIL_THRESHOLDS = {
  /** Up to this many participants render as full cards. */
  fullCards: 8,
  /** Above this, the rail collapses to an avatar stack + drawer. */
  compact: 20,
};

/**
 * Focus Room design tokens, transcribed from the feature specification in
 * `current_implementation /focusroom/FOCUSROOM_DESIGN_SYSTEM.md` and
 * `FOCUSROOM_JOIN_UI.md` §31. The Focus Room owns this palette — it is intentionally
 * distinct from the dashboard's, because the spec defines its own.
 *
 * The matching CSS custom properties live on `.focusroom-scope` in index.css; use those
 * for styling and these for values that have to reach JavaScript (geometry, timings).
 */
export const FOCUSROOM_TOKENS = {
  color: {
    background: '#07090C',
    /** Contrast overlay over the scene. Spec range: rgba(5,8,12,0.22–0.40). */
    overlay: 'rgba(5, 8, 12, 0.32)',
    panel: 'rgba(12, 15, 18, 0.72)',
    /** Opaque fallback where backdrop-filter is unsupported. */
    panelStrong: 'rgba(12, 15, 18, 0.88)',
    panelBorder: 'rgba(255, 255, 255, 0.1)',
    text: '#F5F7FA',
    textSecondary: '#9AA3AD',
    textMuted: '#727A84',
    /** The single room accent. */
    accent: '#D6E6FF',
    accentStrong: '#AFCFFF',
    success: '#5BD38B',
    warning: '#F4C95D',
    danger: '#EF7272',
    info: '#8AB7FF',
  },
  shadow: '0 10px 40px rgba(0, 0, 0, 0.24)',
  radius: { sm: 10, md: 14, lg: 18, pill: 999 },
  /** Avatar diameters, in px. */
  avatar: { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 },
  presenceDot: 7,
  geometry: {
    /** Spec: 88–140px expanded. */
    railWidth: 112,
    /** Spec: 300–360px desktop, 280–320px tablet. */
    stackWidth: 340,
    stackWidthTablet: 300,
    /** Spec: 16–24px desktop, 12–20px tablet, 10–16px mobile. */
    safeArea: 20,
    safeAreaTablet: 16,
    safeAreaMobile: 12,
    panelHeaderHeight: 48,
  },
  /** Layer model from FOCUSROOM_JOIN_UI.md §5. */
  z: {
    background: 0,
    contrast: 1,
    ambient: 10,
    rail: 20,
    panels: 30,
    header: 40,
    controlBar: 50,
    popover: 60,
    profileModal: 70,
    toast: 80,
  },
  /** Motion durations in ms. Timer digits are never animated. */
  motion: { hover: 140, panel: 200, modal: 240 },
  backdrop: { color: 'rgba(0, 0, 0, 0.56)', blur: '8px' },
} as const;

/** Presence grace period before a disconnected participant is shown as gone (spec §29). */
export const ROOM_PRESENCE_GRACE_MS = 30_000;
