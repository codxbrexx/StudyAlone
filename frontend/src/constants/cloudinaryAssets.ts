/**
 * Cloudinary Asset Registry for StudyAlone
 * Centralized high-availability media assets CDN configuration.
 */
export const CLOUDINARY_ASSETS = {
  heroLight: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788192031/deepstudy_hero.png',
  iconLight: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181691/icon.png',
  iconDark: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181696/dark_icon.png',
  spotifyElements: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181698/sportify_elements.png',
  timeTrackerElements: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181697/time_tracker_elements.png',
  planFocus: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181696/plan_focus.png',
  roomUi: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181696/room-ui.png',
  roomElements: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181695/room-elements.png',
  productivityElement: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181694/productivity_element.png',
  deepWorkElements: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181693/deep_work_elements.png',
  leaderboardUi: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181691/leaderboard-ui.png',
  aiElements: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181691/ai_elements.png',
  profileLogo: 'https://res.cloudinary.com/deeqntusc/image/upload/v1788181691/icon.png',
} as const;

export type CloudinaryAssetName = keyof typeof CLOUDINARY_ASSETS;

