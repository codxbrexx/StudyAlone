import { describe, it, expect } from 'vitest';
import { SoundStrategyRegistry } from '../../utils/audioStrategies/soundRegistry';
import type { SoundSynthesisStrategy } from '../../utils/audioStrategies/types';

describe('SoundStrategyRegistry (Strategy Pattern & Open/Closed Principle)', () => {
  it('resolves standard built-in sound strategies', () => {
    const registry = new SoundStrategyRegistry();

    expect(registry.has('white')).toBe(true);
    expect(registry.has('white-noise')).toBe(true);
    expect(registry.has('rain')).toBe(true);
    expect(registry.has('ocean')).toBe(true);
    expect(registry.has('waves')).toBe(true);
    expect(registry.has('campfire')).toBe(true);

    const rainStrategy = registry.resolve('rain');
    expect(rainStrategy.id).toBe('rain');
  });

  it('falls back to default ambient hum when an unknown sound ID is requested', () => {
    const registry = new SoundStrategyRegistry();
    const fallback = registry.resolve('non-existent-sound-12345');
    expect(fallback.id).toBe('ambient-hum');
  });

  it('allows dynamic registration of custom strategies at runtime without modifying code (OCP)', () => {
    const registry = new SoundStrategyRegistry();

    class CustomBinauralStrategy implements SoundSynthesisStrategy {
      readonly id = 'binaural-beats';
      readonly aliases = ['theta-waves'];

      generate(): () => void {
        return () => {};
      }
    }

    registry.register(new CustomBinauralStrategy());

    expect(registry.has('binaural-beats')).toBe(true);
    expect(registry.has('theta-waves')).toBe(true);
    expect(registry.resolve('theta-waves').id).toBe('binaural-beats');
  });
});
