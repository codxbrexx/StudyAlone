/**
 * Sound Synthesis Strategy Types
 *
 * Implements:
 * - Strategy Pattern: Decouples individual sound synthesis algorithms from the AudioEngine.
 * - Open/Closed Principle (OCP): New ambient sound algorithms can be added by implementing SoundSynthesisStrategy without modifying AudioEngine.
 * - Single Responsibility Principle (SRP): Each strategy class has only one reason to change: tuning its specific audio synthesis formula.
 */

export interface SoundSynthesisStrategy {
  /**
   * Primary identifier of the sound (e.g., 'rain', 'white', 'ocean')
   */
  readonly id: string;

  /**
   * Optional aliases for the sound identifier
   */
  readonly aliases?: string[];

  /**
   * Generates and connects Web Audio nodes to the destination gain node.
   * @param ctx Active AudioContext
   * @param output Output GainNode to route synthesized audio into
   * @returns Cleanup teardown function to safely stop and disconnect nodes
   */
  generate(ctx: AudioContext, output: GainNode): () => void;
}
