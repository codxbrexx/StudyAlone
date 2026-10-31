import type { SoundSynthesisStrategy } from './types';

/**
 * White Noise Strategy
 */
export class WhiteNoiseStrategy implements SoundSynthesisStrategy {
  readonly id = 'white';
  readonly aliases = ['white-noise'];

  generate(ctx: AudioContext, output: GainNode): () => void {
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
      try {
        noise.stop();
        noise.disconnect();
      } catch {}
    };
  }
}

/**
 * Pink Noise Strategy
 */
export class PinkNoiseStrategy implements SoundSynthesisStrategy {
  readonly id = 'pink';
  readonly aliases = ['pink-noise'];

  generate(ctx: AudioContext, output: GainNode): () => void {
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
      try {
        noise.stop();
        noise.disconnect();
      } catch {}
    };
  }
}

/**
 * Brown Noise Strategy
 */
export class BrownNoiseStrategy implements SoundSynthesisStrategy {
  readonly id = 'brown';
  readonly aliases = ['brown-noise'];

  generate(ctx: AudioContext, output: GainNode): () => void {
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
      try {
        noise.stop();
        noise.disconnect();
      } catch {}
    };
  }
}

/**
 * Rain Synthesis Strategy
 */
export class RainStrategy implements SoundSynthesisStrategy {
  readonly id = 'rain';

  generate(ctx: AudioContext, output: GainNode): () => void {
    const pinkGen = new PinkNoiseStrategy();
    const pinkStop = pinkGen.generate(ctx, output);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    output.connect(filter);

    return () => {
      pinkStop();
    };
  }
}

/**
 * Ocean / Waves Strategy
 */
export class OceanStrategy implements SoundSynthesisStrategy {
  readonly id = 'ocean';
  readonly aliases = ['waves'];

  generate(ctx: AudioContext, output: GainNode): () => void {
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
      } catch {}
    };
  }
}

/**
 * Wind Strategy
 */
export class WindStrategy implements SoundSynthesisStrategy {
  readonly id = 'wind';

  generate(ctx: AudioContext, output: GainNode): () => void {
    const pinkGen = new PinkNoiseStrategy();
    return pinkGen.generate(ctx, output);
  }
}

/**
 * Campfire Strategy
 */
export class CampfireStrategy implements SoundSynthesisStrategy {
  readonly id = 'campfire';
  readonly aliases = ['fire'];

  generate(ctx: AudioContext, output: GainNode): () => void {
    const brownGen = new BrownNoiseStrategy();
    return brownGen.generate(ctx, output);
  }
}

/**
 * Birds Chirping Strategy
 */
export class BirdsStrategy implements SoundSynthesisStrategy {
  readonly id = 'birds';

  generate(ctx: AudioContext, output: GainNode): () => void {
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

    const intervalId = setInterval(() => {
      if (Math.random() > 0.4) playChirp();
    }, 1500);

    return () => clearInterval(intervalId);
  }
}

/**
 * Bubbles Strategy
 */
export class BubblesStrategy implements SoundSynthesisStrategy {
  readonly id = 'bubbles';

  generate(ctx: AudioContext, output: GainNode): () => void {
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

    const intervalId = setInterval(playPop, 800);
    return () => clearInterval(intervalId);
  }
}

/**
 * Clicks / Keyboard / Mouse / Writing Strategy
 */
export class ClicksStrategy implements SoundSynthesisStrategy {
  readonly id = 'keyboard';
  readonly aliases = ['mouse', 'pencil', 'paper'];

  generate(ctx: AudioContext, output: GainNode): () => void {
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

    const intervalId = setInterval(() => {
      if (Math.random() > 0.3) playClick();
    }, 300);

    return () => clearInterval(intervalId);
  }
}

/**
 * Ambient Hum Fallback Strategy
 */
export class AmbientHumStrategy implements SoundSynthesisStrategy {
  readonly id = 'ambient-hum';
  readonly aliases = ['default'];

  generate(ctx: AudioContext, output: GainNode): () => void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    osc.connect(output);
    osc.start();
    return () => {
      try {
        osc.stop();
      } catch {}
    };
  }
}
