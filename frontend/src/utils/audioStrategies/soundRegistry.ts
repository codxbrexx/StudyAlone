import type { SoundSynthesisStrategy } from './types';
import {
  WhiteNoiseStrategy,
  PinkNoiseStrategy,
  BrownNoiseStrategy,
  RainStrategy,
  OceanStrategy,
  WindStrategy,
  CampfireStrategy,
  BirdsStrategy,
  BubblesStrategy,
  ClicksStrategy,
  AmbientHumStrategy,
} from './soundStrategies';

/**
 * Sound Strategy Registry (Registry / Factory Pattern)
 *
 * Implements:
 * - Open/Closed Principle (OCP): New audio algorithms can be registered dynamically at runtime without modifying the engine.
 * - Single Responsibility Principle (SRP): Registry is solely responsible for indexing and resolving strategies.
 */
export class SoundStrategyRegistry {
  private strategies: Map<string, SoundSynthesisStrategy> = new Map();
  private defaultStrategy: SoundSynthesisStrategy = new AmbientHumStrategy();

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    const defaults: SoundSynthesisStrategy[] = [
      new WhiteNoiseStrategy(),
      new PinkNoiseStrategy(),
      new BrownNoiseStrategy(),
      new RainStrategy(),
      new OceanStrategy(),
      new WindStrategy(),
      new CampfireStrategy(),
      new BirdsStrategy(),
      new BubblesStrategy(),
      new ClicksStrategy(),
      this.defaultStrategy,
    ];

    defaults.forEach((strat) => this.register(strat));
  }

  /**
   * Register a new sound synthesis strategy
   */
  public register(strategy: SoundSynthesisStrategy): void {
    this.strategies.set(strategy.id.toLowerCase(), strategy);
    if (strategy.aliases) {
      strategy.aliases.forEach((alias) => {
        this.strategies.set(alias.toLowerCase(), strategy);
      });
    }
  }

  /**
   * Resolve a strategy by sound ID or alias, falling back to ambient hum
   */
  public resolve(id: string): SoundSynthesisStrategy {
    const found = this.strategies.get(id.toLowerCase());
    return found || this.defaultStrategy;
  }

  /**
   * Check if a specific sound identifier is registered
   */
  public has(id: string): boolean {
    return this.strategies.has(id.toLowerCase());
  }

  /**
   * List all registered sound identifiers
   */
  public getRegisteredIds(): string[] {
    return Array.from(this.strategies.keys());
  }
}

export const defaultSoundRegistry = new SoundStrategyRegistry();
