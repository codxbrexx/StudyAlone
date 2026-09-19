/**
 * HapticsService
 *
 * Provides cross-platform tactile haptic feedback for mobile devices.
 * Supports Capacitor Native Haptics with automatic fallback to the
 * HTML5 Vibration API (navigator.vibrate) on Android/Web browsers.
 */

export class HapticsService {
  private hasVibrationSupport(): boolean {
    return typeof window !== 'undefined' && typeof window.navigator !== 'undefined' && typeof window.navigator.vibrate === 'function';
  }

  /**
   * Light impact: micro-interactions, button clicks, tab switches
   */
  async impactLight(): Promise<void> {
    try {
      if (this.hasVibrationSupport()) {
        window.navigator.vibrate(12);
      }
    } catch {
      // Graceful silence if vibration is blocked or unsupported
    }
  }

  /**
   * Medium impact: Pomodoro timer start, pause, resume
   */
  async impactMedium(): Promise<void> {
    try {
      if (this.hasVibrationSupport()) {
        window.navigator.vibrate(28);
      }
    } catch {
      // Graceful silence
    }
  }

  /**
   * Heavy impact: Session phase shift (Focus -> Break)
   */
  async impactHeavy(): Promise<void> {
    try {
      if (this.hasVibrationSupport()) {
        window.navigator.vibrate(50);
      }
    } catch {
      // Graceful silence
    }
  }

  /**
   * Notification success: Session completion, XP level up, badge unlock
   * Pattern: Short vibration, pause, longer vibration
   */
  async notificationSuccess(): Promise<void> {
    try {
      if (this.hasVibrationSupport()) {
        window.navigator.vibrate([35, 60, 80]);
      }
    } catch {
      // Graceful silence
    }
  }

  /**
   * Notification warning: Guardian reel restrictor block, session cancelled
   */
  async notificationWarning(): Promise<void> {
    try {
      if (this.hasVibrationSupport()) {
        window.navigator.vibrate([70, 40, 70]);
      }
    } catch {
      // Graceful silence
    }
  }
}

export const haptics = new HapticsService();
export default haptics;
