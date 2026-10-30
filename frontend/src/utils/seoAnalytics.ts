/**
 * SEO & GEO Conversion Tracking Utility for StudyAlone
 * Dispatches structured telemetry to Google Analytics 4 (window.gtag) and dataLayer.
 * Safe for privacy-focused browsers; fails silently when analytics is blocked.
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

export type SEOEventType =
  | 'seo_landing_view'
  | 'timer_session_started'
  | 'room_cta_clicked'
  | 'guide_cta_clicked'
  | 'guest_mode_started'
  | 'cohort_room_selected';

export const trackSEOEvent = (eventName: SEOEventType, params: Record<string, any> = {}) => {
  try {
    const payload = {
      ...params,
      timestamp: new Date().toISOString(),
      page_path: typeof window !== 'undefined' ? window.location.pathname : '',
    };

    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }

    if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...payload });
    }
  } catch {
    // Fail silently in environments where adblockers or privacy shields block analytics
  }
};
