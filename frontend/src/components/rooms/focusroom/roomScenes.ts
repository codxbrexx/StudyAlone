import { DEFAULT_FOCUS_SCENES, type FocusScene } from '@/styles/DeepStudyTokens';

/** The ambient presets a room can be created with. */
export type AmbientPreset =
  | 'none'
  | 'lofi'
  | 'rain'
  | 'binaural'
  | 'cafe'
  | 'fireplace'
  | 'forest';

/**
 * Maps a room's ambient preset to the scene shown behind it.
 *
 * Scenes are chosen against FOCUSROOM_DESIGN_SYSTEM.md §Scene Guidelines — visually calm,
 * low movement, generous empty space, no embedded text or logos — because the scene sits
 * behind the timer and chat and must stay decorative rather than structural.
 */
const PRESET_SCENE_IDS: Record<AmbientPreset, string> = {
  none: 'cozy-library',
  lofi: 'motion-lofi-room',
  rain: 'motion-rain-window',
  binaural: 'deep-cosmos',
  cafe: 'aesthetic-coffee',
  fireplace: 'motion-fireplace',
  forest: 'misty-forest',
};

const FALLBACK_SCENE_ID = 'cozy-library';

/** Resolves the scene for a room, falling back to a calm default for unknown presets. */
export const resolveRoomScene = (preset?: string): FocusScene => {
  const id = PRESET_SCENE_IDS[preset as AmbientPreset] ?? FALLBACK_SCENE_ID;
  return (
    DEFAULT_FOCUS_SCENES.find((s) => s.id === id) ??
    DEFAULT_FOCUS_SCENES.find((s) => s.id === FALLBACK_SCENE_ID) ??
    DEFAULT_FOCUS_SCENES[0]
  );
};
