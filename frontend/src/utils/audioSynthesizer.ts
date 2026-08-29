// Web Audio API Ambient Sound Synthesizer Engine
// Generates realistic white noise, pink noise, brown noise, rain, waves, wind, campfire, and ambient effects.

class AudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: Map<string, { stop: () => void; gainNode: GainNode }> = new Map();
  private masterGain: GainNode | null = null;
  private isMasterMuted: boolean = false;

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

  public setMasterMute(muted: boolean) {
    this.isMasterMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  public setMasterVolume(volumeRatio: number) {
    if (this.masterGain && this.ctx && !this.isMasterMuted) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volumeRatio)), this.ctx.currentTime);
    }
  }

  public stopSound(id: string) {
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

  public stopAll() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch (e) {
        // ignore
      }
    });
    this.activeNodes.clear();
  }

  public setVolume(id: string, volumeRatio: number) {
    const node = this.activeNodes.get(id);
    if (node && this.ctx) {
      node.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volumeRatio)), this.ctx.currentTime);
    }
  }

  public playSound(id: string, volume: number = 0.5) {
    this.stopSound(id);
    const ctx = this.getContext();
    const soundGain = ctx.createGain();
    soundGain.gain.setValueAtTime(volume, ctx.currentTime);
    soundGain.connect(this.masterGain!);

    let stopFn = () => {};

    switch (id) {
      case 'white':
      case 'white-noise':
        stopFn = this.createWhiteNoise(ctx, soundGain);
        break;
      case 'pink':
      case 'pink-noise':
        stopFn = this.createPinkNoise(ctx, soundGain);
        break;
      case 'brown':
      case 'brown-noise':
        stopFn = this.createBrownNoise(ctx, soundGain);
        break;
      case 'rain':
        stopFn = this.createRainSynth(ctx, soundGain);
        break;
      case 'ocean':
      case 'waves':
        stopFn = this.createOceanSynth(ctx, soundGain);
        break;
      case 'wind':
        stopFn = this.createWindSynth(ctx, soundGain);
        break;
      case 'campfire':
      case 'fire':
        stopFn = this.createCampfireSynth(ctx, soundGain);
        break;
      case 'birds':
        stopFn = this.createBirdsSynth(ctx, soundGain);
        break;
      case 'bubbles':
        stopFn = this.createBubblesSynth(ctx, soundGain);
        break;
      case 'keyboard':
      case 'mouse':
      case 'pencil':
      case 'paper':
        stopFn = this.createClicksSynth(ctx, soundGain);
        break;
      default:
        // Generic smooth ambient hum for other sounds
        stopFn = this.createAmbientHum(ctx, soundGain);
        break;
    }

    this.activeNodes.set(id, { stop: stopFn, gainNode: soundGain });
  }

  private createWhiteNoise(ctx: AudioContext, output: GainNode): () => void {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    noise.connect(output);
    noise.start();
    return () => {
      noise.stop();
      noise.disconnect();
    };
  }

  private createPinkNoise(ctx: AudioContext, output: GainNode): () => void {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    noise.connect(output);
    noise.start();
    return () => {
      noise.stop();
      noise.disconnect();
    };
  }

  private createBrownNoise(ctx: AudioContext, output: GainNode): () => void {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);

    noise.connect(filter);
    filter.connect(output);
    noise.start();

    return () => {
      noise.stop();
      noise.disconnect();
    };
  }

  private createRainSynth(ctx: AudioContext, output: GainNode): () => void {
    const pinkStop = this.createPinkNoise(ctx, output);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    output.connect(filter);

    return () => {
      pinkStop();
    };
  }

  private createOceanSynth(ctx: AudioContext, output: GainNode): () => void {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(200, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noise.connect(filter);
    filter.connect(output);

    lfo.start();
    noise.start();

    return () => {
      try {
        noise.stop();
        lfo.stop();
      } catch (e) {}
    };
  }

  private createWindSynth(ctx: AudioContext, output: GainNode): () => void {
    const pinkStop = this.createPinkNoise(ctx, output);
    return () => pinkStop();
  }

  private createCampfireSynth(ctx: AudioContext, output: GainNode): () => void {
    const brownStop = this.createBrownNoise(ctx, output);
    return () => brownStop();
  }

  private createBirdsSynth(ctx: AudioContext, output: GainNode): () => void {
    let intervalId: any;
    const playChirp = () => {
      if (ctx.state === 'closed') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(2500 + Math.random() * 800, now);
      osc.frequency.exponentialRampToValueAtTime(3500 + Math.random() * 500, now + 0.1);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(output);
      osc.start(now);
      osc.stop(now + 0.15);
    };

    intervalId = setInterval(() => {
      if (Math.random() > 0.4) playChirp();
    }, 1500);

    return () => clearInterval(intervalId);
  }

  private createBubblesSynth(ctx: AudioContext, output: GainNode): () => void {
    let intervalId: any;
    const playPop = () => {
      if (ctx.state === 'closed') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(400 + Math.random() * 600, now);
      osc.frequency.exponentialRampToValueAtTime(800 + Math.random() * 400, now + 0.08);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(output);
      osc.start(now);
      osc.stop(now + 0.08);
    };

    intervalId = setInterval(playPop, 800);
    return () => clearInterval(intervalId);
  }

  private createClicksSynth(ctx: AudioContext, output: GainNode): () => void {
    let intervalId: any;
    const playClick = () => {
      if (ctx.state === 'closed') return;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.02, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.005));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.connect(output);
      noise.start();
    };

    intervalId = setInterval(() => {
      if (Math.random() > 0.3) playClick();
    }, 300);

    return () => clearInterval(intervalId);
  }

  private createAmbientHum(ctx: AudioContext, output: GainNode): () => void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    osc.connect(output);
    osc.start();
    return () => {
      try {
        osc.stop();
      } catch (e) {}
    };
  }
}

export const audioEngine = new AudioEngine();
