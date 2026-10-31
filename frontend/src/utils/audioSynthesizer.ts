// Web Audio API Ambient Sound Synthesizer Engine
// Refactored to adhere to SOLID principles:
// - Single Responsibility: AudioEngine manages Web Audio context lifecycle and master routing.
// - Open/Closed: Uses Strategy Pattern (SoundSynthesisStrategy) for pluggable procedural audio generators.
// - Dependency Inversion: Depends on the SoundSynthesisStrategy abstraction and SoundStrategyRegistry.

import { SoundStrategyRegistry, defaultSoundRegistry } from './audioStrategies/soundRegistry';
import type { SoundSynthesisStrategy } from './audioStrategies/types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: Map<string, { stop: () => void; gainNode: GainNode }> = new Map();
  private masterGain: GainNode | null = null;
  private isMasterMuted: boolean = false;
  private registry: SoundStrategyRegistry;

  constructor(registry: SoundStrategyRegistry = defaultSoundRegistry) {
    this.registry = registry;
  }

  /**
   * Extensibility hook allowing registration of new procedural sound strategies at runtime (OCP)
   */
  public registerStrategy(strategy: SoundSynthesisStrategy): void {
    this.registry.register(strategy);
  }

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setMasterMute(muted: boolean): void {
    this.isMasterMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  public setMasterVolume(volumeRatio: number): void {
    if (this.masterGain && this.ctx && !this.isMasterMuted) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volumeRatio)), this.ctx.currentTime);
    }
  }

  public stopSound(id: string): void {
    const node = this.activeNodes.get(id);
    if (node) {
      try {
        node.stop();
      } catch (e) {
        // ignore
      }
      this.activeNodes.delete(id);
    }
  }

  public stopAll(): void {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch (e) {
        // ignore
      }
    });
    this.activeNodes.clear();
  }

  public setVolume(id: string, volumeRatio: number): void {
    const node = this.activeNodes.get(id);
    if (node && this.ctx) {
      node.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volumeRatio)), this.ctx.currentTime);
    }
  }

  public playSound(id: string, volume: number = 0.5): void {
    this.stopSound(id);
    const ctx = this.getContext();
    const soundGain = ctx.createGain();
    soundGain.gain.setValueAtTime(volume, ctx.currentTime);
    soundGain.connect(this.masterGain!);

    // Delegate generation to strategy resolved by registry (Strategy Pattern)
    const strategy = this.registry.resolve(id);
    const stopFn = strategy.generate(ctx, soundGain);

    this.activeNodes.set(id, { stop: stopFn, gainNode: soundGain });
  }
}

export const audioEngine = new AudioEngine();
