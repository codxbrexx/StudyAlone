/**
 * Cloudinary Asset Registry for StudyAlone
 * Centralized high-availability media assets CDN configuration.
 * All assets include automatic modern format (AVIF/WebP) and compression transformations (f_auto,q_auto).
 */
export const CLOUDINARY_ASSETS = {
  heroLight: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788192031/deepstudy_hero.png',
  iconLight: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181691/icon.png',
  iconDark: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181696/dark_icon.png',
  spotifyElements: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181698/sportify_elements.png',
  timeTrackerElements: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181697/time_tracker_elements.png',
  planFocus: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181696/plan_focus.png',
  roomUi: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181696/room-ui.png',
  roomElements: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181695/room-elements.png',
  productivityElement: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181694/productivity_element.png',
  deepWorkElements: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181693/deep_work_elements.png',
  leaderboardUi: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181691/leaderboard-ui.png',
  aiElements: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181691/ai_elements.png',
  profileLogo: 'https://res.cloudinary.com/deeqntusc/image/upload/f_auto,q_auto/v1788181691/icon.png',
  landingVideoEmbed: 'https://player.cloudinary.com/embed/?cloud_name=deeqntusc&public_id=StudyAlone_Immersive_Focus_Workspace_amp_Productivity_app&profile=cld-default&autoplay=true&loop=true&muted=true',
  landingVideoMp4: 'https://res.cloudinary.com/deeqntusc/video/upload/StudyAlone_Immersive_Focus_Workspace_amp_Productivity_app.mp4',
} as const;

export type CloudinaryAssetName = keyof typeof CLOUDINARY_ASSETS;

/**
 * Transforms a raw Cloudinary asset URL with custom dimensions and f_auto,q_auto delivery.
 */
export const getOptimizedImageUrl = (url: string, width?: number): string => {
  if (!url || !url.includes('res.cloudinary.com')) return url;
  if (width) {
    if (url.includes('/upload/f_auto,q_auto/')) {
      return url.replace('/upload/f_auto,q_auto/', `/upload/f_auto,q_auto,w_${width}/`);
    }
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
};


