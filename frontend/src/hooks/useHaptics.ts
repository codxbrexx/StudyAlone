import { useCallback } from 'react';
import haptics from '../services/mobile/hapticsService';

/**
 * useHaptics
 *
 * Custom React hook exposing tactile feedback functions
 * for mobile and web interaction.
 */
export function useHaptics() {
  const impactLight = useCallback(() => {
    return haptics.impactLight();
  }, []);

  const impactMedium = useCallback(() => {
    return haptics.impactMedium();
  }, []);

  const impactHeavy = useCallback(() => {
    return haptics.impactHeavy();
  }, []);

  const notificationSuccess = useCallback(() => {
    return haptics.notificationSuccess();
  }, []);

  const notificationWarning = useCallback(() => {
    return haptics.notificationWarning();
  }, []);

  return {
    impactLight,
    impactMedium,
    impactHeavy,
    notificationSuccess,
    notificationWarning,
  };
}

export default useHaptics;
