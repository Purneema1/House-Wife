// Procedural Web Audio API Sound Effects, Real Rainfall, Vehicle Traffic & AI Voice Playback

export interface AmbientAudioState {
  raining: boolean;
  outdoorFactor: number; // 1.0 outside, ~0.35 indoors
  carProximity: number; // 0..1
  carSpeed: number;
  bikeProximity: number; // 0..1
  bikeSpeed: number;
  riverProximity?: number; // 0..1
  playerDriveActive?: boolean;
  playerDriveSpeed?: number;
  playerDriveKind?: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | null;
  playerTurbo?: boolean;
  policeChaseActive?: boolean;
  policeProximity?: number; // 0..1
  isPaused: boolean;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private activeVoiceAudio: HTMLAudioElement | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;

  private activeVoiceUrl: string | null = null;
  private audioPrimed = false;
  private voiceDucking = false;

  // Continuous ambient node graphs (lazily created on first user-unlocked AudioContext)
  private ambientReady = false;
  private rainLowGain: GainNode | null = null;
  private rainLowFilter: BiquadFilterNode | null = null;
  private rainHighGain: GainNode | null = null;
  private carOsc1: OscillatorNode | null = null;
  private carOsc2: OscillatorNode | null = null;
  private carFilter: BiquadFilterNode | null = null;
  private carEngineGain: GainNode | null = null;
  private carTurboOsc: OscillatorNode | null = null;
  private carTurboGain: GainNode | null = null;
  private carTireGain: GainNode | null = null;
  private bikeOsc: OscillatorNode | null = null;
  private bikeGain: GainNode | null = null;
  private planeTurbineOsc: OscillatorNode | null = null;
  private planeWhineOsc: OscillatorNode | null = null;
  private planeJetFilter: BiquadFilterNode | null = null;
  private planeJetGain: GainNode | null = null;
  private heliBladeOsc: OscillatorNode | null = null;
  private heliPulseLfo: OscillatorNode | null = null;
  private heliWashFilter: BiquadFilterNode | null = null;
  private heliGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private riverGain: GainNode | null = null;
  private nextRainDropAt = 0;
  private nextThunderAt = 0;

  public enabled = true;
  public volume = 0.9;

  private getCtx(createIfMissing = true, forceEnable = false): AudioContext | null {
    if ((!this.enabled && !forceEnable) || typeof window === 'undefined') return null;
    if (!this.ctx && createIfMissing) {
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

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 3.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    // Voss / Paul Kellet pink-noise approximation for natural rainfall texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    // Crossfade loop ends so 3.2s seamless loop never clicks
    const fadeSamples = Math.min(2048, Math.floor(len * 0.05));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      out[i] = out[i] * t + out[len - fadeSamples + i] * (1 - t);
    }
    this.pinkNoiseBuffer = buf;
    return buf;
  }

  private ensureAmbientNodes(ctx: AudioContext) {
    if (this.ambientReady) return;
    this.ambientReady = true;

    const pinkBuf = this.getPinkNoiseBuffer(ctx);

    // 1. Rainfall Steady Low-Patter Layer + Crisp Drizzle Layer
    const rainLowSrc = ctx.createBufferSource();
    rainLowSrc.buffer = pinkBuf;
    rainLowSrc.loop = true;
    const rainLowFilter = ctx.createBiquadFilter();
    rainLowFilter.type = 'lowpass';
    rainLowFilter.frequency.value = 680;
    const rainLowGain = ctx.createGain();
    rainLowGain.gain.value = 0;
    rainLowSrc.connect(rainLowFilter);
    rainLowFilter.connect(rainLowGain);
    rainLowGain.connect(ctx.destination);
    rainLowSrc.start();

    const rainHighSrc = ctx.createBufferSource();
    rainHighSrc.buffer = pinkBuf;
    rainHighSrc.loop = true;
    const rainHighFilter = ctx.createBiquadFilter();
    rainHighFilter.type = 'bandpass';
    rainHighFilter.frequency.value = 3200;
    rainHighFilter.Q.value = 0.85;
    const rainHighGain = ctx.createGain();
    rainHighGain.gain.value = 0;
    rainHighSrc.connect(rainHighFilter);
    rainHighFilter.connect(rainHighGain);
    rainHighGain.connect(ctx.destination);
    rainHighSrc.start();

    this.rainLowFilter = rainLowFilter;
    this.rainLowGain = rainLowGain;
    this.rainHighGain = rainHighGain;

    // 2. Car Engine Rumble + Road Tire Whoosh
    const carOsc1 = ctx.createOscillator();
    carOsc1.type = 'sawtooth';
    carOsc1.frequency.value = 54;
    const carOsc2 = ctx.createOscillator();
    carOsc2.type = 'triangle';
    carOsc2.frequency.value = 108;
    const carFilter = ctx.createBiquadFilter();
    carFilter.type = 'lowpass';
    carFilter.frequency.value = 210;
    const carEngineGain = ctx.createGain();
    carEngineGain.gain.value = 0;
    carOsc1.connect(carFilter);
    carOsc2.connect(carFilter);
    carFilter.connect(carEngineGain);
    carEngineGain.connect(ctx.destination);
    carOsc1.start();
    carOsc2.start();

    const carTireSrc = ctx.createBufferSource();
    carTireSrc.buffer = pinkBuf;
    carTireSrc.loop = true;
    const carTireFilter = ctx.createBiquadFilter();
    carTireFilter.type = 'bandpass';
    carTireFilter.frequency.value = 430;
    carTireFilter.Q.value = 1.1;
    const carTireGain = ctx.createGain();
    carTireGain.gain.value = 0;
    carTireSrc.connect(carTireFilter);
    carTireFilter.connect(carTireGain);
    carTireGain.connect(ctx.destination);
    carTireSrc.start();

    this.carOsc1 = carOsc1;
    this.carOsc2 = carOsc2;
    this.carFilter = carFilter;
    this.carEngineGain = carEngineGain;
    this.carTireGain = carTireGain;

    // 2b. Modern Sports / Racing Car Turbo & Intake Whine
    const carTurboOsc = ctx.createOscillator();
    carTurboOsc.type = 'sine';
    carTurboOsc.frequency.value = 540;
    const carTurboGain = ctx.createGain();
    carTurboGain.gain.value = 0;
    carTurboOsc.connect(carTurboGain);
    carTurboGain.connect(ctx.destination);
    carTurboOsc.start();
    this.carTurboOsc = carTurboOsc;
    this.carTurboGain = carTurboGain;

    // 3. Motorbike / Scooter Exhaust Thrum
    const bikeOsc = ctx.createOscillator();
    bikeOsc.type = 'sawtooth';
    bikeOsc.frequency.value = 102;
    const bikeFilter = ctx.createBiquadFilter();
    bikeFilter.type = 'bandpass';
    bikeFilter.frequency.value = 390;
    bikeFilter.Q.value = 2.1;
    const bikeGain = ctx.createGain();
    bikeGain.gain.value = 0;
    bikeOsc.connect(bikeFilter);
    bikeFilter.connect(bikeGain);
    bikeGain.connect(ctx.destination);
    bikeOsc.start();

    this.bikeOsc = bikeOsc;
    this.bikeGain = bikeGain;

    // 3b. Jet Airplane Twin-Turbofan Turbine + High-Altitude Air Rush
    const planeTurbineOsc = ctx.createOscillator();
    planeTurbineOsc.type = 'sawtooth';
    planeTurbineOsc.frequency.value = 72;
    const planeWhineOsc = ctx.createOscillator();
    planeWhineOsc.type = 'sine';
    planeWhineOsc.frequency.value = 460;
    const planeJetSrc = ctx.createBufferSource();
    planeJetSrc.buffer = pinkBuf;
    planeJetSrc.loop = true;
    const planeJetFilter = ctx.createBiquadFilter();
    planeJetFilter.type = 'bandpass';
    planeJetFilter.frequency.value = 540;
    planeJetFilter.Q.value = 0.65;
    const planeJetGain = ctx.createGain();
    planeJetGain.gain.value = 0;
    const planeWhineGain = ctx.createGain();
    planeWhineGain.gain.value = 0.14;
    planeTurbineOsc.connect(planeJetFilter);
    planeWhineOsc.connect(planeWhineGain);
    planeWhineGain.connect(planeJetGain);
    planeJetSrc.connect(planeJetFilter);
    planeJetFilter.connect(planeJetGain);
    planeJetGain.connect(ctx.destination);
    planeTurbineOsc.start();
    planeWhineOsc.start();
    planeJetSrc.start();

    this.planeTurbineOsc = planeTurbineOsc;
    this.planeWhineOsc = planeWhineOsc;
    this.planeJetFilter = planeJetFilter;
    this.planeJetGain = planeJetGain;

    // 3c. Helicopter Rhythmic Rotor Chop + Turbine Downwash
    const heliBladeOsc = ctx.createOscillator();
    heliBladeOsc.type = 'sawtooth';
    heliBladeOsc.frequency.value = 54;
    const heliWashSrc = ctx.createBufferSource();
    heliWashSrc.buffer = pinkBuf;
    heliWashSrc.loop = true;
    const heliWashFilter = ctx.createBiquadFilter();
    heliWashFilter.type = 'lowpass';
    heliWashFilter.frequency.value = 340;
    const heliPulseMod = ctx.createGain();
    heliPulseMod.gain.value = 0.65;
    const heliPulseLfo = ctx.createOscillator();
    heliPulseLfo.type = 'sine';
    heliPulseLfo.frequency.value = 13.5;
    const heliLfoDepth = ctx.createGain();
    heliLfoDepth.gain.value = 0.35;
    heliPulseLfo.connect(heliLfoDepth);
    heliLfoDepth.connect(heliPulseMod.gain);
    const heliGain = ctx.createGain();
    heliGain.gain.value = 0;
    heliBladeOsc.connect(heliWashFilter);
    heliWashSrc.connect(heliWashFilter);
    heliWashFilter.connect(heliPulseMod);
    heliPulseMod.connect(heliGain);
    heliGain.connect(ctx.destination);
    heliBladeOsc.start();
    heliWashSrc.start();
    heliPulseLfo.start();
    this.heliBladeOsc = heliBladeOsc;
    this.heliPulseLfo = heliPulseLfo;
    this.heliWashFilter = heliWashFilter;
    this.heliGain = heliGain;

    // 3d. Police Cruiser Two-Tone Emergency Siren
    const sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'triangle';
    sirenOsc.frequency.value = 660;
    const sirenFilter = ctx.createBiquadFilter();
    sirenFilter.type = 'bandpass';
    sirenFilter.frequency.value = 820;
    sirenFilter.Q.value = 1.4;
    const sirenGain = ctx.createGain();
    sirenGain.gain.value = 0;
    sirenOsc.connect(sirenFilter);
    sirenFilter.connect(sirenGain);
    sirenGain.connect(ctx.destination);
    sirenOsc.start();
    this.sirenOsc = sirenOsc;
    this.sirenGain = sirenGain;

    // 4. Mountain River (Khola) Gentle Rushing Water
    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = pinkBuf;
    riverSrc.loop = true;
    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 620;
    riverFilter.Q.value = 0.72;
    const riverGain = ctx.createGain();
    riverGain.gain.value = 0;
    riverSrc.connect(riverFilter);
    riverFilter.connect(riverGain);
    riverGain.connect(ctx.destination);
    riverSrc.start();
    this.riverGain = riverGain;

    this.nextRainDropAt = ctx.currentTime + 0.5;
    this.nextThunderAt = ctx.currentTime + 8;
  }

  public setVoiceDucking(active: boolean) {
    this.voiceDucking = active;
  }

  public updateAmbient(state: AmbientAudioState) {
    if (!this.enabled || typeof window === 'undefined') {
      if (this.ctx && this.ambientReady) {
        const now = this.ctx.currentTime;
        this.rainLowGain?.gain.setTargetAtTime(0, now, 0.05);
        this.rainHighGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carEngineGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carTurboGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carTireGain?.gain.setTargetAtTime(0, now, 0.05);
        this.bikeGain?.gain.setTargetAtTime(0, now, 0.05);
        this.planeJetGain?.gain.setTargetAtTime(0, now, 0.05);
        this.heliGain?.gain.setTargetAtTime(0, now, 0.05);
        this.sirenGain?.gain.setTargetAtTime(0, now, 0.05);
        this.riverGain?.gain.setTargetAtTime(0, now, 0.05);
      }
      return;
    }

    // Only drive ambient nodes once user has unlocked AudioContext via any click/tap
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.ensureAmbientNodes(ctx);

    const now = ctx.currentTime;
    const duckMult = this.voiceDucking ? 0.14 : 1.0;
    const master = state.isPaused ? 0 : this.volume * duckMult;

    // Rain levels
    const rainFactor = state.raining ? state.outdoorFactor : 0;
    this.rainLowFilter?.frequency.setTargetAtTime(
      state.outdoorFactor > 0.7 ? 740 : 320,
      now,
      0.18
    );
    this.rainLowGain?.gain.setTargetAtTime(rainFactor * 0.22 * master, now, 0.14);
    this.rainHighGain?.gain.setTargetAtTime(
      (state.outdoorFactor > 0.7 ? rainFactor * 0.14 : rainFactor * 0.03) * master,
      now,
      0.14
    );

    if (state.raining && !state.isPaused && master > 0.05) {
      if (now >= this.nextRainDropAt) {
        this.nextRainDropAt = now + 0.14 + Math.random() * 0.26;
        if (state.outdoorFactor > 0.5) {
          const dropFreq = 1150 + Math.random() * 1400;
          this.playTone(dropFreq, dropFreq * 1.25, 0.045, 'sine', 0.025 * state.outdoorFactor);
        }
      }
      if (now >= this.nextThunderAt) {
        this.nextThunderAt = now + 11 + Math.random() * 14;
        this.playNoise({
          filterType: 'lowpass',
          startFreq: 135,
          endFreq: 55,
          duration: 1.5,
          volume: 0.18 * state.outdoorFactor,
        });
      }
    }

    // Modern Racing / Sports Car Exhaust + Multi-Gear RPM + Traffic Pass-by
    if (state.playerDriveActive && state.playerDriveKind === 'car') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const gearSpan = 3.4;
      const gearIdx = Math.min(5, Math.floor(spd / gearSpan));
      const gearFrac = spd < 0.25 ? 0 : (spd % gearSpan) / gearSpan;
      const rpm = spd < 0.25 ? 0.18 : 0.34 + gearFrac * 0.54 + gearIdx * 0.045;
      const freq1 = 62 + rpm * 155;
      this.carOsc1?.frequency.setTargetAtTime(freq1, now, 0.06);
      this.carOsc2?.frequency.setTargetAtTime(freq1 * 2.01, now, 0.06);
      this.carFilter?.frequency.setTargetAtTime(
        340 + rpm * 1420 + (state.playerTurbo ? 380 : 0),
        now,
        0.07
      );
      this.carEngineGain?.gain.setTargetAtTime((0.085 + rpm * 0.085) * master, now, 0.06);
      this.carTireGain?.gain.setTargetAtTime(
        Math.min(0.14, (spd / 16) * 0.11) * master,
        now,
        0.08
      );
      this.carTurboOsc?.frequency.setTargetAtTime(
        560 + rpm * 920 + (state.playerTurbo ? 260 : 0),
        now,
        0.07
      );
      const turboGain = state.playerTurbo || spd > 8.5 ? (state.playerTurbo ? 0.042 : 0.018) : 0;
      this.carTurboGain?.gain.setTargetAtTime(turboGain * master, now, 0.08);
    } else {
      const carLevel = state.carProximity * state.outdoorFactor * master;
      const carRpmFactor = 0.85 + Math.min(1.35, state.carSpeed / 7.5);
      this.carOsc1?.frequency.setTargetAtTime(58 * carRpmFactor, now, 0.09);
      this.carOsc2?.frequency.setTargetAtTime(116 * carRpmFactor, now, 0.09);
      this.carFilter?.frequency.setTargetAtTime(280 + carRpmFactor * 360, now, 0.1);
      this.carEngineGain?.gain.setTargetAtTime(carLevel * 0.105, now, 0.08);
      this.carTireGain?.gain.setTargetAtTime(carLevel * 0.11, now, 0.08);
      this.carTurboGain?.gain.setTargetAtTime(0, now, 0.08);
    }

    // Bike / Scooter Exhaust (player sports bike rev or street pass-by)
    if (
      state.playerDriveActive &&
      (state.playerDriveKind === 'motorbike' || state.playerDriveKind === 'scooter')
    ) {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const bikeBase = state.playerDriveKind === 'motorbike' ? 112 : 92;
      const bikeRpm = 0.8 + Math.min(1.75, spd / 8.5) + (state.playerTurbo ? 0.25 : 0);
      this.bikeOsc?.frequency.setTargetAtTime(bikeBase * bikeRpm, now, 0.06);
      this.bikeGain?.gain.setTargetAtTime((0.065 + Math.min(0.06, spd * 0.004)) * master, now, 0.06);
    } else {
      const bikeLevel = state.bikeProximity * state.outdoorFactor * master;
      const bikeRpmFactor = 0.85 + Math.min(1.2, state.bikeSpeed / 8.0);
      this.bikeOsc?.frequency.setTargetAtTime(94 * bikeRpmFactor, now, 0.08);
      this.bikeGain?.gain.setTargetAtTime(bikeLevel * 0.075, now, 0.08);
    }

    // Twin-Turbofan Jet Airplane Audio
    if (state.playerDriveActive && state.playerDriveKind === 'plane') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const thrustNorm = Math.min(1.25, spd / 32);
      this.planeTurbineOsc?.frequency.setTargetAtTime(
        68 + thrustNorm * 88 + (state.playerTurbo ? 18 : 0),
        now,
        0.09
      );
      this.planeWhineOsc?.frequency.setTargetAtTime(
        460 + thrustNorm * 860 + (state.playerTurbo ? 180 : 0),
        now,
        0.1
      );
      this.planeJetFilter?.frequency.setTargetAtTime(
        480 + thrustNorm * 920,
        now,
        0.1
      );
      this.planeJetGain?.gain.setTargetAtTime(
        (0.065 + thrustNorm * 0.13 + (state.playerTurbo ? 0.04 : 0)) * master,
        now,
        0.09
      );
    } else {
      this.planeJetGain?.gain.setTargetAtTime(0, now, 0.12);
    }

    // Helicopter Main Rotor Chop + Turbine Downwash
    if (state.playerDriveActive && state.playerDriveKind === 'helicopter') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const chopNorm = Math.min(1.2, spd / 22 + (state.playerTurbo ? 0.35 : 0.25));
      this.heliBladeOsc?.frequency.setTargetAtTime(48 + chopNorm * 24, now, 0.08);
      this.heliPulseLfo?.frequency.setTargetAtTime(12.5 + chopNorm * 6.5, now, 0.08);
      this.heliWashFilter?.frequency.setTargetAtTime(280 + chopNorm * 380, now, 0.08);
      this.heliGain?.gain.setTargetAtTime((0.085 + chopNorm * 0.08) * master, now, 0.08);
    } else {
      this.heliGain?.gain.setTargetAtTime(0, now, 0.12);
    }

    // Police Two-Tone Emergency Siren
    if (state.policeChaseActive && !state.isPaused) {
      const prox = Math.max(0.2, Math.min(1.0, state.policeProximity ?? 0.5));
      const hi = Math.floor(now * 2.4) % 2 === 0;
      this.sirenOsc?.frequency.setTargetAtTime(hi ? 880 : 655, now, 0.035);
      this.sirenGain?.gain.setTargetAtTime(prox * 0.13 * master, now, 0.06);
    } else {
      this.sirenGain?.gain.setTargetAtTime(0, now, 0.1);
    }

    // Himalayan river flow ambience
    const riverLevel = (state.riverProximity ?? 0) * state.outdoorFactor * master;
    this.riverGain?.gain.setTargetAtTime(riverLevel * 0.145, now, 0.14);
  }

  public unlockAudio(force = false) {
    const ctx = this.getCtx(true, force);
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      // Play 1-sample silent tick synchronously inside user gesture so mobile WebKit/Chrome unlocks async voice playback
      if (!this.audioPrimed || ctx.state !== 'running') {
        try {
          const silentBuf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = silentBuf;
          src.connect(ctx.destination);
          src.start(0);
          this.audioPrimed = true;
        } catch {
          // ignore
        }
      }
    }
  }

  public stopVoiceAudio() {
    this.voiceDucking = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // ignore
      }
      this.activeVoiceSource = null;
    }
    if (this.activeVoiceAudio) {
      try {
        this.activeVoiceAudio.pause();
        this.activeVoiceAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeVoiceAudio = null;
    }
    if (this.activeVoiceUrl) {
      try {
        URL.revokeObjectURL(this.activeVoiceUrl);
      } catch {
        // ignore
      }
      this.activeVoiceUrl = null;
    }
  }

  private normalizeVoiceBuffer(buf: AudioBuffer) {
    let peak = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
      }
    }
    if (peak > 0.004 && peak < 0.88) {
      const scale = Math.min(4.2, 0.9 / peak);
      for (let ch = 0; ch < buf.numberOfChannels; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
          data[i] *= scale;
        }
      }
    }
  }

  public async playVoiceBase64(
    base64Wav: string,
    mimeType = 'audio/wav',
    forcePlay = false
  ): Promise<void> {
    if ((!this.enabled && !forcePlay) || !base64Wav) return;
    this.stopVoiceAudio();
    this.voiceDucking = true;

    const bin = window.atob(base64Wav);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }

    const ctx = this.getCtx(true, forcePlay);
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const audioBuf = await ctx.decodeAudioData(bytes.buffer.slice(0));
        this.normalizeVoiceBuffer(audioBuf);
        if (ctx.state === 'running') {
          const src = ctx.createBufferSource();
          src.buffer = audioBuf;

          // Voice Clarity Chain: Rumble cut -> Presence boost (2.4kHz) -> Soft-knee Compressor -> 3.0x Gain Boost
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 90;

          const presence = ctx.createBiquadFilter();
          presence.type = 'peaking';
          presence.frequency.value = 2400;
          presence.Q.value = 1.0;
          presence.gain.value = 3.5;

          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -20;
          comp.knee.value = 12;
          comp.ratio.value = 5.5;
          comp.attack.value = 0.004;
          comp.release.value = 0.16;

          const gain = ctx.createGain();
          gain.gain.value = Math.min(3.4, Math.max(1.8, this.volume * 3.0));

          src.connect(hp);
          hp.connect(presence);
          presence.connect(comp);
          comp.connect(gain);
          gain.connect(ctx.destination);

          this.activeVoiceSource = src;
          await new Promise<void>((resolve) => {
            src.onended = () => {
              this.voiceDucking = false;
              if (this.activeVoiceSource === src) {
                this.activeVoiceSource = null;
              }
              resolve();
            };
            src.start(0);
          });
          return;
        }
      } catch {
        // Fall through to HTMLAudioElement Blob playback
      }
    }

    const blob = new Blob([bytes], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    this.activeVoiceUrl = blobUrl;
    const audio = new Audio(blobUrl);
    audio.volume = 1.0;
    this.activeVoiceAudio = audio;

    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        this.voiceDucking = false;
        if (this.activeVoiceUrl === blobUrl) {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {
            // ignore
          }
          this.activeVoiceUrl = null;
        }
        if (this.activeVoiceAudio === audio) {
          this.activeVoiceAudio = null;
        }
      };
      audio.onended = () => {
        cleanup();
        resolve();
      };
      audio.onerror = () => {
        cleanup();
        reject(new Error('Audio playback failed on this device.'));
      };
      audio.play().catch((err) => {
        cleanup();
        reject(
          err instanceof Error
            ? err
            : new Error('Tap "Play AI Voice" to listen.')
        );
      });
    });
  }

  public async speakTextFallback(text: string, lang = 'ne-NP'): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    this.stopVoiceAudio();
    this.voiceDucking = true;
    await new Promise<void>((resolve) => {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.volume = 1.0;
        utter.rate = 0.96;
        utter.onend = () => {
          this.voiceDucking = false;
          resolve();
        };
        utter.onerror = () => {
          this.voiceDucking = false;
          resolve();
        };
        window.speechSynthesis.speak(utter);
      } catch {
        this.voiceDucking = false;
        resolve();
      }
    });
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

  playWaterPour() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 1350,
      endFreq: 2400,
      q: 1.5,
      duration: 0.34,
      volume: 0.14,
    });
    this.playTone(620, 940, 0.12, 'sine', 0.06, 0.03);
    this.playTone(980, 1280, 0.09, 'sine', 0.05, 0.14);
  }

  playTempleBell() {
    const partials: [number, number, number][] = [
      [330, 1.45, 0.16],
      [661.5, 1.1, 0.12],
      [992.8, 0.85, 0.08],
      [1326, 0.55, 0.055],
      [1985, 0.35, 0.035],
    ];
    partials.forEach(([freq, dur, vol]) => {
      this.playTone(freq, freq * 0.996, dur, 'sine', vol, 0);
    });
  }

  playCarHorn(pitchMult = 1) {
    const f1 = 370 * pitchMult;
    const f2 = 466.16 * pitchMult;
    this.playTone(f1, f1, 0.24, 'sawtooth', 0.11, 0);
    this.playTone(f2, f2, 0.24, 'triangle', 0.12, 0);
  }

  playBikeHorn() {
    this.playTone(680, 695, 0.14, 'square', 0.085, 0);
  }

  playJetTakeoffChime() {
    this.playTone(587.33, 587.33, 0.16, 'sine', 0.13, 0);
    this.playTone(783.99, 783.99, 0.24, 'sine', 0.14, 0.14);
  }

  playCarCrash() {
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 950,
      endFreq: 140,
      duration: 0.42,
      volume: 0.26,
    });
    this.playTone(130, 48, 0.3, 'sawtooth', 0.16, 0);
    this.playTone(420, 180, 0.16, 'triangle', 0.1, 0.03);
  }

  playVehicleExplosion(proximity = 1.0) {
    const scale = Math.max(0.18, Math.min(1.0, proximity));
    // Sub-bass chest-thump shockwave
    this.playTone(96, 22, 0.78, 'sine', 0.34 * scale, 0);
    this.playTone(150, 34, 0.52, 'sawtooth', 0.22 * scale, 0.02);
    // Lowpass fireball blast roar
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 1650,
      endFreq: 110,
      duration: 1.15,
      volume: 0.36 * scale,
      delay: 0,
    });
    // Mid-range debris & metal crunch tail
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 900,
      endFreq: 260,
      q: 1.2,
      duration: 0.72,
      volume: 0.22 * scale,
      delay: 0.1,
    });
  }

  playFireCrackle(intensity = 0.6) {
    const vol = Math.max(0.02, Math.min(0.11, 0.09 * intensity));
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 2400 + Math.random() * 1400,
      endFreq: 1200,
      q: 2.4,
      duration: 0.11,
      volume: vol,
    });
    if (Math.random() > 0.45) {
      this.playTone(420 + Math.random() * 340, 210, 0.045, 'triangle', vol * 0.4, 0.03);
    }
  }

  playPedestrianFall() {
    this.playTone(460, 180, 0.2, 'triangle', 0.11, 0);
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 420,
      endFreq: 140,
      duration: 0.16,
      volume: 0.12,
      delay: 0.06,
    });
  }

  playPoliceAlert() {
    this.playTone(880, 660, 0.18, 'triangle', 0.16, 0);
    this.playTone(660, 920, 0.2, 'triangle', 0.16, 0.18);
  }

  playPoliceFine() {
    this.playTone(440, 310, 0.18, 'sawtooth', 0.13, 0);
    this.playTone(310, 210, 0.28, 'sawtooth', 0.13, 0.16);
  }

  playCameraClick() {
    this.playTone(1100, 450, 0.05, 'square', 0.08);
  }

  playJump() {
    this.playTone(260, 520, 0.14, 'sine', 0.11);
  }
}

export const sound = new SoundEngine();
