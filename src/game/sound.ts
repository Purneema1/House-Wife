// Procedural Web Audio API Sound Effects & Foley (zero external audio dependencies)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public enabled = true;
  public volume = 0.9;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    const finalVol = Math.max(0.001, volume * this.volume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(opts: {
    filterType: BiquadFilterType;
    startFreq: number;
    endFreq?: number;
    q?: number;
    duration: number;
    volume: number;
    delay?: number;
  }) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.startFreq, now);
    if (opts.endFreq && opts.endFreq !== opts.startFreq) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, opts.endFreq),
        now + opts.duration
      );
    }
    if (opts.q !== undefined) {
      filter.Q.setValueAtTime(opts.q, now);
    }

    const gain = ctx.createGain();
    const finalVol = Math.max(0.001, opts.volume * this.volume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalVol, now + Math.min(0.02, opts.duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + opts.duration + 0.03);
  }

  playTap() {
    this.playTone(540, 720, 0.065, 'triangle', 0.11);
  }

  playCoin() {
    this.playTone(987, 987, 0.08, 'sine', 0.14, 0);
    this.playTone(1318, 1318, 0.18, 'sine', 0.14, 0.07);
  }

  playSuccess() {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.14, 0.08);
    this.playTone(783.99, 783.99, 0.24, 'triangle', 0.16, 0.16);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.02, 0.22, 'triangle', 0.16, i * 0.09);
    });
  }

  playToothpasteSqueeze() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 340,
      endFreq: 190,
      q: 2.6,
      duration: 0.14,
      volume: 0.16,
    });
    this.playTone(230, 140, 0.09, 'sine', 0.07, 0.02);
  }

  playBrushScrub() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 1900,
      endFreq: 2700,
      q: 1.8,
      duration: 0.1,
      volume: 0.15,
      delay: 0,
    });
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 2600,
      endFreq: 1800,
      q: 1.8,
      duration: 0.1,
      volume: 0.14,
      delay: 0.11,
    });
  }

  playSplash() {
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 950,
      endFreq: 1850,
      duration: 0.22,
      volume: 0.14,
    });
    this.playTone(460, 220, 0.12, 'sine', 0.08, 0.02);
    this.playTone(720, 1080, 0.09, 'sine', 0.06, 0.08);
  }

  playDishScrub() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 1700,
      endFreq: 2800,
      q: 2.2,
      duration: 0.13,
      volume: 0.14,
    });
    this.playTone(1350, 1850, 0.05, 'sine', 0.05, 0.05);
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 1100,
      endFreq: 650,
      duration: 0.16,
      volume: 0.1,
      delay: 0.1,
    });
  }

  playSizzle() {
    this.playNoise({
      filterType: 'highpass',
      startFreq: 2100,
      endFreq: 3400,
      duration: 0.34,
      volume: 0.15,
    });
    this.playTone(260, 390, 0.06, 'triangle', 0.04, 0.02);
  }

  playVacuumHum() {
    this.playTone(95, 138, 0.28, 'sawtooth', 0.075, 0);
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 420,
      endFreq: 980,
      q: 1.4,
      duration: 0.28,
      volume: 0.16,
    });
  }

  playWasherSpin() {
    this.playTone(150, 340, 0.26, 'triangle', 0.08, 0);
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 780,
      endFreq: 1350,
      duration: 0.28,
      volume: 0.14,
      delay: 0.03,
    });
  }

  playEatBite() {
    // Warm ceramic plate / spoon clink + soft crispy bite
    this.playTone(2150, 2020, 0.055, 'sine', 0.07, 0);
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 1100,
      endFreq: 620,
      q: 1.8,
      duration: 0.12,
      volume: 0.13,
      delay: 0.05,
    });
  }

  playSipDrink() {
    this.playTone(1480, 1620, 0.09, 'sine', 0.08, 0);
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 850,
      endFreq: 1450,
      q: 2.0,
      duration: 0.16,
      volume: 0.1,
      delay: 0.04,
    });
  }

  playRemoteClick() {
    this.playTone(1350, 480, 0.045, 'square', 0.07, 0);
    this.playTone(587.33, 587.33, 0.12, 'triangle', 0.1, 0.06);
    this.playTone(880, 880, 0.18, 'triangle', 0.1, 0.13);
  }

  playTvShowChime() {
    this.playTone(440, 440, 0.1, 'sine', 0.09, 0);
    this.playTone(554.37, 554.37, 0.1, 'sine', 0.09, 0.08);
    this.playTone(659.25, 659.25, 0.2, 'sine', 0.11, 0.16);
  }

  playMeow() {
    this.playTone(620, 880, 0.15, 'triangle', 0.12, 0);
    this.playTone(880, 490, 0.22, 'triangle', 0.11, 0.14);
  }

  playBark() {
    this.playTone(280, 140, 0.1, 'sawtooth', 0.11, 0);
    this.playTone(310, 130, 0.11, 'sawtooth', 0.11, 0.13);
  }

  playCameraClick() {
    this.playTone(1100, 450, 0.05, 'square', 0.08);
  }

  playJump() {
    this.playTone(260, 520, 0.14, 'sine', 0.11);
  }
}

export const sound = new SoundEngine();
