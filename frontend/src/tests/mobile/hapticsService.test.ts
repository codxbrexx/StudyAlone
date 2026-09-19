import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { HapticsService } from '../../services/mobile/hapticsService';

describe('HapticsService', () => {
  let hapticsService: HapticsService;
  let vibrateSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vibrateSpy = vi.fn().mockReturnValue(true);
    Object.defineProperty(window.navigator, 'vibrate', {
      value: vibrateSpy,
      writable: true,
      configurable: true,
    });
    hapticsService = new HapticsService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('impactLight should trigger 12ms vibration pulse', async () => {
    await hapticsService.impactLight();
    expect(vibrateSpy).toHaveBeenCalledWith(12);
  });

  it('impactMedium should trigger 28ms vibration pulse', async () => {
    await hapticsService.impactMedium();
    expect(vibrateSpy).toHaveBeenCalledWith(28);
  });

  it('impactHeavy should trigger 50ms vibration pulse', async () => {
    await hapticsService.impactHeavy();
    expect(vibrateSpy).toHaveBeenCalledWith(50);
  });

  it('notificationSuccess should trigger celebration pattern', async () => {
    await hapticsService.notificationSuccess();
    expect(vibrateSpy).toHaveBeenCalledWith([35, 60, 80]);
  });

  it('notificationWarning should trigger alert pattern', async () => {
    await hapticsService.notificationWarning();
    expect(vibrateSpy).toHaveBeenCalledWith([70, 40, 70]);
  });

  it('should handle missing navigator.vibrate gracefully without throwing', async () => {
    Object.defineProperty(window.navigator, 'vibrate', {
      value: undefined,
      writable: true,
      configurable: true,
    });

    await expect(hapticsService.impactLight()).resolves.not.toThrow();
  });
});
