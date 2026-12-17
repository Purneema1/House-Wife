// Procedural Web Audio API Sound Effects, Real Rainfall, Vehicle Traffic & AI Voice Playback

export interface AmbientAudioState {
  raining: boolean;
  stormy?: boolean; // Heavy storm mode with gusts & thunder
  stormIntensity?: number; // 0..1 storm severity
  windStrength?: number; // 0..1 valley wind strength
  outdoorFactor: number; // 1.0 outside, ~0.35 indoors
  carProximity: number; // 0..1
  carSpeed: number;
  bikeProximity: number; // 0..1
  bikeSpeed: number;
  riverProximity?: number; // 0..1
  birdFactor?: number; // 0..1 natural birdsong outside
  isSwimming?: boolean;
  swimSpeed?: number;
  playerDriveActive?: boolean;
  playerDriveSpeed?: number;
  playerDriveKind?: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | null;
  playerTurbo?: boolean;
  policeChaseActive?: boolean;
  policeProximity?: number; // 0..1
  isPaused: boolean;
}

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private activeVoiceAudio: HTMLAudioElement | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private primedVoiceEl: HTMLAudioElement | null = null;

  private activeVoiceUrl: string | null = null;
  private audioPrimed = false;
  private autoUnlockAttached = false;
  private voiceDucking = false;

  // Modern Procedural Background Music State
  private musicMasterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicBassBoost: BiquadFilterNode | null = null;
  private musicTimerId: number | null = null;
  private musicStepIndex = 0;
  private musicNextNoteAt = 0;
  private isGamePaused = false;
  private isMenuDucked = false;
  private tvAudioTimerId: number | null = null;
  private tvChannelActive: number | null = null;
  private tvStep = 0;

  // Continuous ambient node graphs (lazily created on first user-unlocked AudioContext)
  private ambientReady = false;
  private rainLowGain: GainNode | null = null;
  private rainLowFilter: BiquadFilterNode | null = null;
  private rainMidFilter: BiquadFilterNode | null = null;
  private rainMidGain: GainNode | null = null;
  private rainHighFilter: BiquadFilterNode | null = null;
  private rainHighGain: GainNode | null = null;
  private windLowFilter: BiquadFilterNode | null = null;
  private windLowGain: GainNode | null = null;
  private windHighFilter: BiquadFilterNode | null = null;
  private windHighGain: GainNode | null = null;
  private carOsc1: OscillatorNode | null = null;
  private carOsc2: OscillatorNode | null = null;
  private carFilter: BiquadFilterNode | null = null;
  private carEngineGain: GainNode | null = null;
  private carTurboOsc: OscillatorNode | null = null;
  private carTurboGain: GainNode | null = null;
  private carTireGain: GainNode | null = null;
  private bikeOsc: OscillatorNode | null = null;
  private bikeFilter: BiquadFilterNode | null = null;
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
  private riverDeepGain: GainNode | null = null;
  private riverBabbleGain: GainNode | null = null;
  private nextRainDropAt = 0;
  private nextThunderAt = 0;
  private nextWindGustAt = 0;
  private wasStorming = false;
  private onThunderCallback: ((intensity: number) => void) | null = null;
  private nextRiverGurgleAt = 0;
  private nextSwimSplashAt = 0;
  private nextBirdCallAt = 0;

  public setThunderCallback(cb: ((intensity: number) => void) | null) {
    this.onThunderCallback = cb;
  }

  public enabled = true;
  public musicEnabled = true;
  public volume = 0.9;
  public musicVolume = 0.8;

  constructor() {
    this.attachAutoUnlock();
  }

  private attachAutoUnlock() {
    if (this.autoUnlockAttached || typeof window === 'undefined') return;
    this.autoUnlockAttached = true;
    const onGesture = () => {
      this.unlockAudio(false);
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });
    window.addEventListener('touchend', onGesture, { passive: true });
    window.addEventListener('click', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.ctx && this.musicMasterGain) {
          this.musicMasterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
        }
      } else if (this.ctx) {
        this.ctx
          .resume()
          .then(() => {
            if (this.musicEnabled && this.musicVolume > 0.001) {
              this.startBackgroundMusic();
            }
            this.updateMusicGain();
          })
          .catch(() => {});
      }
    });
  }

  private getCtx(createIfMissing = true, forceEnable = false): AudioContext | null {
    if ((!this.enabled && !this.musicEnabled && !forceEnable) || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx && createIfMissing) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && (this.ctx.state as string) !== 'running') {
      this.ctx
        .resume()
        .then(() => {
          if (this.musicEnabled && this.musicVolume > 0.001) {
            this.startBackgroundMusic();
          }
          this.updateMusicGain();
        })
        .catch(() => {});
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

    // 1. Multi-Band Rainfall Texture (Ground Roar + Rooftop/Leaf Patter + Open-Air Drizzle Spray)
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
    rainLowSrc.start(0, 0);

    const rainMidSrc = ctx.createBufferSource();
    rainMidSrc.buffer = pinkBuf;
    rainMidSrc.loop = true;
    const rainMidFilter = ctx.createBiquadFilter();
    rainMidFilter.type = 'bandpass';
    rainMidFilter.frequency.value = 1450;
    rainMidFilter.Q.value = 0.65;
    const rainMidGain = ctx.createGain();
    rainMidGain.gain.value = 0;
    rainMidSrc.connect(rainMidFilter);
    rainMidFilter.connect(rainMidGain);
    rainMidGain.connect(ctx.destination);
    rainMidSrc.start(0, 0.75);

    const rainHighSrc = ctx.createBufferSource();
    rainHighSrc.buffer = pinkBuf;
    rainHighSrc.loop = true;
    const rainHighFilter = ctx.createBiquadFilter();
    rainHighFilter.type = 'bandpass';
    rainHighFilter.frequency.value = 3400;
    rainHighFilter.Q.value = 0.8;
    const rainHighGain = ctx.createGain();
    rainHighGain.gain.value = 0;
    rainHighSrc.connect(rainHighFilter);
    rainHighFilter.connect(rainHighGain);
    rainHighGain.connect(ctx.destination);
    rainHighSrc.start(0, 1.55);

    this.rainLowFilter = rainLowFilter;
    this.rainLowGain = rainLowGain;
    this.rainMidFilter = rainMidFilter;
    this.rainMidGain = rainMidGain;
    this.rainHighFilter = rainHighFilter;
    this.rainHighGain = rainHighGain;

    // 1b. Dynamic Valley & Storm Wind Graph (Deep Resonant Howl + High Foliage/Air Rush)
    const windLowSrc = ctx.createBufferSource();
    windLowSrc.buffer = pinkBuf;
    windLowSrc.loop = true;
    const windLowFilter = ctx.createBiquadFilter();
    windLowFilter.type = 'bandpass';
    windLowFilter.frequency.value = 230;
    windLowFilter.Q.value = 1.6;
    const windLowGain = ctx.createGain();
    windLowGain.gain.value = 0;
    windLowSrc.connect(windLowFilter);
    windLowFilter.connect(windLowGain);
    windLowGain.connect(ctx.destination);
    windLowSrc.start(0, 2.15);

    const windHighSrc = ctx.createBufferSource();
    windHighSrc.buffer = pinkBuf;
    windHighSrc.loop = true;
    const windHighFilter = ctx.createBiquadFilter();
    windHighFilter.type = 'bandpass';
    windHighFilter.frequency.value = 840;
    windHighFilter.Q.value = 1.8;
    const windHighGain = ctx.createGain();
    windHighGain.gain.value = 0;
    windHighSrc.connect(windHighFilter);
    windHighFilter.connect(windHighGain);
    windHighGain.connect(ctx.destination);
    windHighSrc.start(0, 2.7);

    this.windLowFilter = windLowFilter;
    this.windLowGain = windLowGain;
    this.windHighFilter = windHighFilter;
    this.windHighGain = windHighGain;

    // 2. Natural Muffled Car Engine Purr + Road Tire Rolling Noise
    const carOsc1 = ctx.createOscillator();
    carOsc1.type = 'triangle';
    carOsc1.frequency.value = 52;
    const carOsc2 = ctx.createOscillator();
    carOsc2.type = 'sawtooth';
    carOsc2.frequency.value = 104;
    const carOsc2Trim = ctx.createGain();
    carOsc2Trim.gain.value = 0.28;
    const carFilter = ctx.createBiquadFilter();
    carFilter.type = 'lowpass';
    carFilter.frequency.value = 190;
    carFilter.Q.value = 0.7;
    const carEngineGain = ctx.createGain();
    carEngineGain.gain.value = 0;
    carOsc1.connect(carFilter);
    carOsc2.connect(carOsc2Trim);
    carOsc2Trim.connect(carFilter);
    carFilter.connect(carEngineGain);
    carEngineGain.connect(ctx.destination);
    carOsc1.start();
    carOsc2.start();

    const carTireSrc = ctx.createBufferSource();
    carTireSrc.buffer = pinkBuf;
    carTireSrc.loop = true;
    const carTireFilter = ctx.createBiquadFilter();
    carTireFilter.type = 'bandpass';
    carTireFilter.frequency.value = 340;
    carTireFilter.Q.value = 0.75;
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

    // 2b. Subtle Warm Intake / Turbo Air Rush
    const carTurboOsc = ctx.createOscillator();
    carTurboOsc.type = 'sine';
    carTurboOsc.frequency.value = 420;
    const carTurboGain = ctx.createGain();
    carTurboGain.gain.value = 0;
    carTurboOsc.connect(carTurboGain);
    carTurboGain.connect(ctx.destination);
    carTurboOsc.start();
    this.carTurboOsc = carTurboOsc;
    this.carTurboGain = carTurboGain;

    // 3. Warm 4-Stroke Motorbike / Scooter Exhaust Thrum
    const bikeOsc = ctx.createOscillator();
    bikeOsc.type = 'triangle';
    bikeOsc.frequency.value = 68;
    const bikeFilter = ctx.createBiquadFilter();
    bikeFilter.type = 'lowpass';
    bikeFilter.frequency.value = 260;
    bikeFilter.Q.value = 1.2;
    const bikeGain = ctx.createGain();
    bikeGain.gain.value = 0;
    bikeOsc.connect(bikeFilter);
    bikeFilter.connect(bikeGain);
    bikeGain.connect(ctx.destination);
    bikeOsc.start();

    this.bikeOsc = bikeOsc;
    this.bikeFilter = bikeFilter;
    this.bikeGain = bikeGain;

    // 3b. Natural Turbofan Jet Airliner (Broadband Thrust Airflow + Soft Bypass Fan + Deep Core Rumble)
    const planeTurbineOsc = ctx.createOscillator();
    planeTurbineOsc.type = 'triangle';
    planeTurbineOsc.frequency.value = 62;
    const planeTurbineTrim = ctx.createGain();
    planeTurbineTrim.gain.value = 0.32;
    const planeWhineOsc = ctx.createOscillator();
    planeWhineOsc.type = 'sine';
    planeWhineOsc.frequency.value = 390;
    const planeJetSrc = ctx.createBufferSource();
    planeJetSrc.buffer = pinkBuf;
    planeJetSrc.loop = true;
    const planeJetFilter = ctx.createBiquadFilter();
    planeJetFilter.type = 'lowpass';
    planeJetFilter.frequency.value = 520;
    planeJetFilter.Q.value = 0.55;
    const planeJetGain = ctx.createGain();
    planeJetGain.gain.value = 0;
    const planeWhineGain = ctx.createGain();
    planeWhineGain.gain.value = 0.045;
    planeTurbineOsc.connect(planeTurbineTrim);
    planeTurbineTrim.connect(planeJetFilter);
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

    // 3c. Authentic Helicopter Blade-Slap Thump + Rotor Downwash Air
    const heliBladeOsc = ctx.createOscillator();
    heliBladeOsc.type = 'triangle';
    heliBladeOsc.frequency.value = 46;
    const heliBladeTrim = ctx.createGain();
    heliBladeTrim.gain.value = 0.28;
    const heliWashSrc = ctx.createBufferSource();
    heliWashSrc.buffer = pinkBuf;
    heliWashSrc.loop = true;
    const heliWashFilter = ctx.createBiquadFilter();
    heliWashFilter.type = 'lowpass';
    heliWashFilter.frequency.value = 290;
    heliWashFilter.Q.value = 0.7;
    const heliPulseMod = ctx.createGain();
    heliPulseMod.gain.value = 0.58;
    const heliPulseLfo = ctx.createOscillator();
    heliPulseLfo.type = 'sine';
    heliPulseLfo.frequency.value = 11.5;
    const heliLfoDepth = ctx.createGain();
    heliLfoDepth.gain.value = 0.42;
    heliPulseLfo.connect(heliLfoDepth);
    heliLfoDepth.connect(heliPulseMod.gain);
    const heliGain = ctx.createGain();
    heliGain.gain.value = 0;
    heliBladeOsc.connect(heliBladeTrim);
    heliBladeTrim.connect(heliWashFilter);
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

    // 4. Natural Mountain River (Khola): Deep Bed Flow + Modulated Stream Babble + Bubbling
    const riverDeepSrc = ctx.createBufferSource();
    riverDeepSrc.buffer = pinkBuf;
    riverDeepSrc.loop = true;
    const riverDeepFilter = ctx.createBiquadFilter();
    riverDeepFilter.type = 'lowpass';
    riverDeepFilter.frequency.value = 290;
    const riverDeepGain = ctx.createGain();
    riverDeepGain.gain.value = 0;
    riverDeepSrc.connect(riverDeepFilter);
    riverDeepFilter.connect(riverDeepGain);
    riverDeepGain.connect(ctx.destination);
    riverDeepSrc.start();
    this.riverDeepGain = riverDeepGain;

    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = pinkBuf;
    riverSrc.loop = true;
    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 740;
    riverFilter.Q.value = 0.75;
    const riverMod = ctx.createGain();
    riverMod.gain.value = 0.72;
    const riverLfo = ctx.createOscillator();
    riverLfo.type = 'sine';
    riverLfo.frequency.value = 0.36;
    const riverLfoDepth = ctx.createGain();
    riverLfoDepth.gain.value = 0.24;
    riverLfo.connect(riverLfoDepth);
    riverLfoDepth.connect(riverMod.gain);
    const riverGain = ctx.createGain();
    riverGain.gain.value = 0;
    riverSrc.connect(riverFilter);
    riverFilter.connect(riverMod);
    riverMod.connect(riverGain);
    riverGain.connect(ctx.destination);
    riverSrc.start();
    riverLfo.start();
    this.riverGain = riverGain;
    this.riverBabbleGain = riverGain;

    this.nextRainDropAt = ctx.currentTime + 0.4;
    this.nextThunderAt = ctx.currentTime + 3.2;
    this.nextWindGustAt = ctx.currentTime + 2.0;
    this.nextRiverGurgleAt = ctx.currentTime + 0.6;
    this.nextSwimSplashAt = ctx.currentTime + 0.35;
    this.nextBirdCallAt = ctx.currentTime + 1.4;
  }

  private triggerFmChirpNote(
    ctx: AudioContext,
    hpOut: AudioNode,
    startFreq: number,
    peakFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    delay: number,
    trillHz = 36,
    trillDepth = 180
  ) {
    const t0 = ctx.currentTime + delay;
    const tMid = t0 + duration * 0.42;
    const tEnd = t0 + duration;

    // Carrier + subtle 2nd harmonic syrinx overtone
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(Math.max(80, startFreq), t0);
    carrier.frequency.exponentialRampToValueAtTime(Math.max(80, peakFreq), tMid);
    carrier.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), tEnd);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(Math.max(160, startFreq * 2), t0);
    overtone.frequency.exponentialRampToValueAtTime(Math.max(160, peakFreq * 2), tMid);
    overtone.frequency.exponentialRampToValueAtTime(Math.max(160, endFreq * 2), tEnd);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.18;

    // Rapid FM syrinx trill/vibrato modulator
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(trillHz, t0);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(trillDepth, t0);
    lfoDepth.gain.exponentialRampToValueAtTime(Math.max(12, trillDepth * 0.35), tEnd);

    const env = ctx.createGain();
    const peakGain = Math.max(0.001, volume * this.volume);
    env.gain.setValueAtTime(0.0005, t0);
    env.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.016, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0005, tEnd);

    lfo.connect(lfoDepth);
    lfoDepth.connect(carrier.frequency);
    carrier.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(hpOut);

    carrier.start(t0);
    overtone.start(t0);
    lfo.start(t0);
    carrier.stop(tEnd + 0.02);
    overtone.stop(tEnd + 0.02);
    lfo.stop(tEnd + 0.02);
  }

  public playBirdChirp(
    volumeScale = 1,
    speciesHint?: 'dove' | 'swallow' | 'bulbul' | 'eagle' | 'sparrow' | 'koili'
  ) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const base = Math.max(0.15, Math.min(1.15, volumeScale));

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 340;
    hp.connect(ctx.destination);

    const pool: Array<'bulbul' | 'swallow' | 'dove' | 'koili' | 'sparrow' | 'eagle'> = [
      'bulbul',
      'swallow',
      'dove',
      'koili',
      'sparrow',
    ];
    const kind = speciesHint ?? pool[Math.floor(Math.random() * pool.length)];

    if (kind === 'eagle') {
      // High Himalayan eagle/kite descending scream
      const f = 1480 + Math.random() * 190;
      this.triggerFmChirpNote(ctx, hp, f, f * 1.12, f * 0.68, 0.28, 0.036 * base, 0, 22, 65);
      this.triggerFmChirpNote(ctx, hp, f * 0.94, f * 1.05, f * 0.64, 0.24, 0.028 * base, 0.34, 24, 55);
    } else if (kind === 'koili') {
      // Expressive Nepali Koili / Asian Koel ascending-descending flute phrase
      const f = 890 + Math.random() * 110;
      this.triggerFmChirpNote(ctx, hp, f * 0.92, f * 1.08, f * 0.86, 0.19, 0.038 * base, 0, 18, 32);
      this.triggerFmChirpNote(ctx, hp, f * 1.06, f * 1.24, f * 0.94, 0.23, 0.04 * base, 0.25, 20, 38);
    } else if (kind === 'dove') {
      // Soft courtyard spotted-dove cooing phrase
      const f = 540 + Math.random() * 55;
      this.triggerFmChirpNote(ctx, hp, f * 0.95, f * 1.04, f * 0.88, 0.17, 0.034 * base, 0, 26, 28);
      this.triggerFmChirpNote(ctx, hp, f * 0.92, f * 0.99, f * 0.82, 0.22, 0.032 * base, 0.22, 24, 24);
    } else if (kind === 'swallow') {
      // Crisp darting barn-swallow twitter cascade
      const f = 2250 + Math.random() * 420;
      this.triggerFmChirpNote(ctx, hp, f * 0.86, f * 1.28, f * 0.96, 0.068, 0.03 * base, 0, 54, 340);
      this.triggerFmChirpNote(ctx, hp, f * 0.95, f * 1.36, f * 1.04, 0.072, 0.032 * base, 0.085, 58, 380);
      this.triggerFmChirpNote(ctx, hp, f * 1.02, f * 1.42, f * 0.9, 0.095, 0.034 * base, 0.18, 48, 300);
    } else {
      // Melodic Kathmandu sparrow / red-vented bulbul multi-chirp
      const f = 1850 + Math.random() * 380;
      this.triggerFmChirpNote(ctx, hp, f * 0.9, f * 1.3, f * 1.02, 0.082, 0.036 * base, 0, 42, 240);
      this.triggerFmChirpNote(ctx, hp, f * 1.04, f * 1.38, f * 0.94, 0.085, 0.034 * base, 0.115, 46, 260);
      if (Math.random() > 0.35) {
        this.triggerFmChirpNote(ctx, hp, f * 0.98, f * 1.44, f * 1.08, 0.1, 0.032 * base, 0.23, 38, 220);
      }
    }
  }

  private playNaturalBirdCall(outdoorMult: number) {
    this.playBirdChirp(Math.max(0.18, Math.min(1.0, outdoorMult)));
  }

  public setVoiceDucking(active: boolean) {
    this.voiceDucking = active;
    this.updateMusicGain();
  }

  private ensureMusicGraph(ctx: AudioContext) {
    if (this.musicMasterGain && this.musicFilter && this.musicBassBoost) return;

    // Warm high-cut sheen filter keeping crisp hats clear without harshness
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 6800;
    filter.Q.value = 0.55;

    // Modern warm sub & punch low-shelf boost (+4.5 dB around 105 Hz)
    const bassBoost = ctx.createBiquadFilter();
    bassBoost.type = 'lowshelf';
    bassBoost.frequency.value = 105;
    bassBoost.gain.value = 4.5;

    // Punchy mastering glue compressor
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 3.8;
    comp.attack.value = 0.006;
    comp.release.value = 0.16;

    const master = ctx.createGain();
    master.gain.value = 0;

    filter.connect(bassBoost);
    bassBoost.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);
    this.musicFilter = filter;
    this.musicBassBoost = bassBoost;
    this.musicMasterGain = master;
  }

  private getTargetMusicGain(): number {
    if (!this.musicEnabled || this.musicVolume <= 0.001) return 0;
    if (typeof document !== 'undefined' && document.hidden) return 0;
    const base = 0.68 * this.musicVolume;
    if (this.voiceDucking) return base * 0.14;
    if (this.isGamePaused || this.isMenuDucked) return base * 0.82;
    return base;
  }

  private updateMusicGain() {
    if (!this.ctx || !this.musicMasterGain) return;
    const now = this.ctx.currentTime;
    this.musicMasterGain.gain.setTargetAtTime(this.getTargetMusicGain(), now, 0.12);
  }

  private scheduleMusicBeat(ctx: AudioContext, atTime: number, step: number) {
    if (!this.musicFilter || !this.musicEnabled || this.musicVolume <= 0.001) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    // Subtle human groove swing on odd 16th-note subdivisions
    const t = atTime + (step % 2 === 1 ? 0.011 : 0);

    // Modern 128-step (8-bar, 110 BPM) Chill-Pop / Melodic Groove
    // Progression: Fmaj9 -> G6/9 -> Em9 -> Am9 -> Dm9 -> G13 -> Cmaj9 -> C9/G
    const chordProg = [
      { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] }, // Fmaj9
      { bass: 98.0, notes: [196.0, 246.94, 293.66, 329.63, 440.0] }, // G6/9
      { bass: 82.41, notes: [164.81, 196.0, 246.94, 293.66, 369.99] }, // Em9
      { bass: 110.0, notes: [220.0, 261.63, 329.63, 392.0, 493.88] }, // Am9
      { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63] }, // Dm9
      { bass: 98.0, notes: [196.0, 261.63, 293.66, 349.23, 440.0] }, // G13sus
      { bass: 65.41, notes: [261.63, 329.63, 392.0, 493.88, 587.33] }, // Cmaj9
      { bass: 98.0, notes: [261.63, 329.63, 392.0, 493.88, 587.33] }, // Cmaj9/G
    ];
    const bar = Math.floor(step / 16) % chordProg.length;
    const sub = step % 16;
    const chord = chordProg[bar];

    // 1. Punchy Modern Kick Drum (deep 808 sub thump + crisp beater transient)
    const kickHit =
      sub === 0 ||
      sub === 4 ||
      sub === 8 ||
      sub === 12 ||
      (bar % 2 === 1 && sub === 14);
    if (kickHit) {
      const isPickup = sub === 14;
      const kBody = ctx.createOscillator();
      kBody.type = 'sine';
      kBody.frequency.setValueAtTime(isPickup ? 105 : 124, t);
      kBody.frequency.exponentialRampToValueAtTime(43, t + 0.14);

      const kGain = ctx.createGain();
      const kPeak = isPickup ? 0.2 : 0.34;
      kGain.gain.setValueAtTime(0.001, t);
      kGain.gain.linearRampToValueAtTime(kPeak, t + 0.005);
      kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      kBody.connect(kGain);
      kGain.connect(this.musicFilter!);
      kBody.start(t);
      kBody.stop(t + 0.22);

      // Subtle punch click for phone-speaker translation
      const kClick = ctx.createOscillator();
      kClick.type = 'triangle';
      kClick.frequency.setValueAtTime(960, t);
      kClick.frequency.exponentialRampToValueAtTime(185, t + 0.022);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(isPickup ? 0.045 : 0.085, t);
      cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.026);
      kClick.connect(cGain);
      cGain.connect(this.musicFilter!);
      kClick.start(t);
      kClick.stop(t + 0.032);
    }

    // 2. Modern Groove Bassline (Pure Deep Sub + Warm Resonant Funk Synth Pluck)
    const bassPattern: Record<number, { mult: number; dur: number; vel: number }> = {
      0: { mult: 1.0, dur: 0.34, vel: 1.0 },
      3: { mult: 2.0, dur: 0.18, vel: 0.58 },
      6: { mult: 1.0, dur: 0.24, vel: 0.88 },
      8: { mult: 1.5, dur: 0.28, vel: 0.82 },
      11: { mult: 2.0, dur: 0.2, vel: 0.64 },
      14: { mult: bar === 7 ? 1.122 : 1.5, dur: 0.22, vel: 0.72 },
    };
    const bStep = bassPattern[sub];
    if (bStep) {
      const subFreq = Math.max(62, chord.bass * (bStep.mult === 1.0 ? 1 : bStep.mult === 2.0 ? 2 : bStep.mult));
      // Deep pure sine sub-bass
      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(subFreq, t);
      const subEnv = ctx.createGain();
      const sPeak = 0.28 * bStep.vel;
      subEnv.gain.setValueAtTime(0.001, t);
      subEnv.gain.linearRampToValueAtTime(sPeak, t + (sub === 0 ? 0.028 : 0.012));
      subEnv.gain.exponentialRampToValueAtTime(0.001, t + bStep.dur);
      subOsc.connect(subEnv);
      subEnv.connect(this.musicFilter!);
      subOsc.start(t);
      subOsc.stop(t + bStep.dur + 0.03);

      // Warm filtered sawtooth bass overtone so bassline grooves clearly on mobile speakers too
      const harmOsc = ctx.createOscillator();
      harmOsc.type = 'sawtooth';
      harmOsc.frequency.setValueAtTime(chord.bass < 78 ? subFreq * 2 : subFreq, t);

      const bassLp = ctx.createBiquadFilter();
      bassLp.type = 'lowpass';
      bassLp.Q.value = 2.1;
      bassLp.frequency.setValueAtTime(520, t);
      bassLp.frequency.exponentialRampToValueAtTime(165, t + bStep.dur * 0.85);

      const harmEnv = ctx.createGain();
      const hPeak = 0.125 * bStep.vel;
      harmEnv.gain.setValueAtTime(0.001, t);
      harmEnv.gain.linearRampToValueAtTime(hPeak, t + 0.012);
      harmEnv.gain.exponentialRampToValueAtTime(0.001, t + bStep.dur);

      harmOsc.connect(bassLp);
      bassLp.connect(harmEnv);
      harmEnv.connect(this.musicFilter!);
      harmOsc.start(t);
      harmOsc.stop(t + bStep.dur + 0.03);
    }

    // 3. Modern Snare / Rim-Clap Backbeat (steps 4 & 12) + Silky 16th Hi-Hat Groove
    if (sub === 4 || sub === 12) {
      const clapNoise = ctx.createBufferSource();
      clapNoise.buffer = this.getPinkNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1780, t);
      bp.Q.value = 1.15;
      const cEnv = ctx.createGain();
      cEnv.gain.setValueAtTime(0.001, t);
      cEnv.gain.linearRampToValueAtTime(0.115, t + 0.005);
      cEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      clapNoise.connect(bp);
      bp.connect(cEnv);
      cEnv.connect(this.musicFilter!);
      clapNoise.start(t);
      clapNoise.stop(t + 0.12);

      // Warm rimshot body
      const rim = ctx.createOscillator();
      rim.type = 'triangle';
      rim.frequency.setValueAtTime(220, t);
      rim.frequency.exponentialRampToValueAtTime(132, t + 0.05);
      const rEnv = ctx.createGain();
      rEnv.gain.setValueAtTime(0.095, t);
      rEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      rim.connect(rEnv);
      rEnv.connect(this.musicFilter!);
      rim.start(t);
      rim.stop(t + 0.07);
    }

    // Crispy silky hi-hats
    const isEvenHat = sub % 2 === 0;
    const isGhostHat = sub === 3 || sub === 7 || sub === 11 || sub === 15;
    const isOpenHat = bar % 2 === 1 && sub === 14;
    if (isEvenHat || isGhostHat || isOpenHat) {
      const hat = ctx.createBufferSource();
      hat.buffer = this.getPinkNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(isOpenHat ? 6400 : 7500, t);
      const hEnv = ctx.createGain();
      const hatGain = isOpenHat ? 0.052 : isEvenHat ? (sub % 4 === 2 ? 0.044 : 0.03) : 0.018;
      const hatDur = isOpenHat ? 0.15 : 0.036;
      hEnv.gain.setValueAtTime(0.0005, t);
      hEnv.gain.linearRampToValueAtTime(hatGain, t + 0.004);
      hEnv.gain.exponentialRampToValueAtTime(0.0005, t + hatDur);
      hat.connect(hp);
      hp.connect(hEnv);
      hEnv.connect(this.musicFilter!);
      hat.start(t, Math.random() * 1.5);
      hat.stop(t + hatDur + 0.015);
    }

    // 4. Lush Warm Rhodes / Electric Piano Chords (sidechain-style soft swell + offbeat stabs)
    const isPadDownbeat = sub === 0;
    const isOffbeatStab = sub === 6 || (bar % 2 === 0 && sub === 10);
    if (isPadDownbeat || isOffbeatStab) {
      const dur = isPadDownbeat ? 0.95 : 0.42;
      const swellIn = isPadDownbeat ? 0.065 : 0.018;
      const chordPeakScale = isPadDownbeat ? 1.0 : 0.72;
      chord.notes.forEach((freq, idx) => {
        const ep = ctx.createOscillator();
        ep.type = idx % 2 === 0 ? 'sine' : 'triangle';
        ep.frequency.setValueAtTime(freq, t);
        if (idx > 0) ep.detune.setValueAtTime(idx % 2 === 1 ? 3.5 : -3.5, t);

        const epEnv = ctx.createGain();
        const peak = (idx === 0 ? 0.062 : 0.044) * chordPeakScale;
        epEnv.gain.setValueAtTime(0.0008, t);
        epEnv.gain.linearRampToValueAtTime(peak, t + swellIn);
        epEnv.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        ep.connect(epEnv);
        epEnv.connect(this.musicFilter!);
        ep.start(t);
        ep.stop(t + dur + 0.04);
      });
    }

    // 5. Catchy Modern Marimba Pluck Hook + Airy Lead & Echo Tail (128-step melody)
    const hookMelody: (number | null)[] = [
      // Bar 0 (Fmaj9)
      659.25, null, 783.99, null, 659.25, null, 523.25, null, null, null, 587.33, null, 659.25, null, 523.25, null,
      // Bar 1 (G6/9)
      587.33, null, 659.25, null, 783.99, null, 659.25, null, null, null, 587.33, null, 493.88, null, 440.0, null,
      // Bar 2 (Em9)
      493.88, null, 587.33, null, 659.25, null, 783.99, null, null, null, 659.25, null, 587.33, null, 493.88, null,
      // Bar 3 (Am9)
      523.25, null, 659.25, null, 783.99, null, 880.0, null, null, null, 783.99, null, 659.25, null, 523.25, null,
      // Bar 4 (Dm9 - Chorus lift)
      880.0, null, 783.99, null, 659.25, null, 587.33, null, 659.25, null, 783.99, null, 880.0, null, null, null,
      // Bar 5 (G13)
      987.77, null, 880.0, null, 783.99, null, 659.25, null, 783.99, null, 880.0, null, 783.99, null, 659.25, null,
      // Bar 6 (Cmaj9 - Euphoric peak)
      1046.5, null, null, 987.77, 880.0, null, 783.99, null, 659.25, null, 783.99, null, 880.0, null, 1046.5, null,
      // Bar 7 (Turnaround)
      783.99, null, 659.25, null, 587.33, null, 523.25, null, null, null, 659.25, null, 523.25, null, null, null,
    ];
    const mFreq = hookMelody[step % hookMelody.length];
    if (mFreq) {
      const isChorus = bar >= 4;
      const playPluck = (noteTime: number, volScale: number) => {
        const core = ctx.createOscillator();
        core.type = isChorus ? 'triangle' : 'sine';
        core.frequency.setValueAtTime(mFreq, noteTime);

        const bell = ctx.createOscillator();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(mFreq * 2, noteTime);
        const bellGain = ctx.createGain();
        bellGain.gain.value = isChorus ? 0.24 : 0.32;

        const env = ctx.createGain();
        const peak = (isChorus ? 0.115 : 0.105) * volScale;
        env.gain.setValueAtTime(0.0008, noteTime);
        env.gain.linearRampToValueAtTime(peak, noteTime + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0008, noteTime + (isChorus ? 0.48 : 0.38));

        core.connect(env);
        bell.connect(bellGain);
        bellGain.connect(env);
        env.connect(this.musicFilter!);
        core.start(noteTime);
        bell.start(noteTime);
        core.stop(noteTime + 0.52);
        bell.stop(noteTime + 0.52);
      };

      playPluck(t, 1.0);
      // Soft modern dotted-eighth stereo echo tail
      playPluck(t + 0.408, 0.24);
    }

    // Airy warm synth pad shimmer sustain in Chorus (bars 4 & 6)
    if (sub === 0 && (bar === 4 || bar === 6)) {
      const leadFreq = bar === 4 ? 1046.5 : 1318.51;
      const air = ctx.createOscillator();
      air.type = 'sine';
      air.frequency.setValueAtTime(leadFreq * 0.992, t);
      air.frequency.linearRampToValueAtTime(leadFreq, t + 0.14);

      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 5.4;
      const vibDepth = ctx.createGain();
      vibDepth.gain.value = 3.2;
      vib.connect(vibDepth);
      vibDepth.connect(air.frequency);

      const aEnv = ctx.createGain();
      aEnv.gain.setValueAtTime(0.0006, t);
      aEnv.gain.linearRampToValueAtTime(0.048, t + 0.22);
      aEnv.gain.exponentialRampToValueAtTime(0.0006, t + 1.45);

      air.connect(aEnv);
      aEnv.connect(this.musicFilter!);
      air.start(t);
      vib.start(t);
      air.stop(t + 1.5);
      vib.stop(t + 1.5);
    }
  }

  public startBackgroundMusic() {
    if (typeof window === 'undefined' || !this.musicEnabled || this.musicVolume <= 0.001) {
      this.updateMusicGain();
      return;
    }
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.ensureMusicGraph(ctx);
    this.updateMusicGain();
    if (this.musicTimerId !== null) return;

    this.musicNextNoteAt = ctx.currentTime + 0.03;
    this.musicTimerId = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      this.updateMusicGain();
      if (!this.musicEnabled || this.musicVolume <= 0.001) return;
      // 110 BPM 16th-note grid (~0.136s per step, 128 steps = 8-bar modern loop)
      const stepSec = 0.13636;
      const lookahead = this.ctx.currentTime + 0.34;
      if (this.musicNextNoteAt < this.ctx.currentTime - 0.5) {
        this.musicNextNoteAt = this.ctx.currentTime + 0.03;
      }
      while (this.musicNextNoteAt < lookahead) {
        this.scheduleMusicBeat(this.ctx, this.musicNextNoteAt, this.musicStepIndex);
        this.musicStepIndex = (this.musicStepIndex + 1) % 128;
        this.musicNextNoteAt += stepSec;
      }
    }, 85);
  }

  public syncMusicSettings(
    soundEnabled: boolean,
    musicEnabled: boolean,
    volume: number,
    musicVolume = this.musicVolume
  ) {
    this.enabled = soundEnabled;
    this.musicEnabled = musicEnabled;
    this.volume = volume;
    this.musicVolume = musicVolume;
    if (this.ctx && this.ctx.state === 'running' && musicEnabled && musicVolume > 0.001) {
      this.startBackgroundMusic();
    }
    this.updateMusicGain();
  }

  public updateAmbient(state: AmbientAudioState) {
    this.isGamePaused = state.isPaused;
    this.updateMusicGain();

    if (this.ctx && this.ctx.state === 'running' && this.musicEnabled && this.musicVolume > 0.001 && this.musicTimerId === null) {
      this.startBackgroundMusic();
    }

    if (!this.enabled || this.volume <= 0.001 || typeof window === 'undefined') {
      if (this.ctx && this.ambientReady) {
        const now = this.ctx.currentTime;
        this.rainLowGain?.gain.setTargetAtTime(0, now, 0.05);
        this.rainMidGain?.gain.setTargetAtTime(0, now, 0.05);
        this.rainHighGain?.gain.setTargetAtTime(0, now, 0.05);
        this.windLowGain?.gain.setTargetAtTime(0, now, 0.05);
        this.windHighGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carEngineGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carTurboGain?.gain.setTargetAtTime(0, now, 0.05);
        this.carTireGain?.gain.setTargetAtTime(0, now, 0.05);
        this.bikeGain?.gain.setTargetAtTime(0, now, 0.05);
        this.planeJetGain?.gain.setTargetAtTime(0, now, 0.05);
        this.heliGain?.gain.setTargetAtTime(0, now, 0.05);
        this.sirenGain?.gain.setTargetAtTime(0, now, 0.05);
        this.riverGain?.gain.setTargetAtTime(0, now, 0.05);
        this.riverDeepGain?.gain.setTargetAtTime(0, now, 0.05);
        this.riverBabbleGain?.gain.setTargetAtTime(0, now, 0.05);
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
    const outdoor = Math.max(0, Math.min(1, state.outdoorFactor));
    const outdoors = outdoor > 0.65;

    // Storm & dynamic gust modulation waves (organic multi-sine swells)
    const stormActive = Boolean(state.raining || state.stormy);
    const stormWave =
      0.56 + 0.24 * Math.sin(now * 0.17) + 0.2 * Math.sin(now * 0.43 + 1.15);
    const stormIntensity = stormActive
      ? Math.max(0.25, Math.min(1.0, state.stormIntensity ?? stormWave))
      : 0;
    const gustWave =
      0.5 + 0.3 * Math.sin(now * 0.53 + 0.4) + 0.2 * Math.sin(now * 1.19 + 2.1);
    const baseWind =
      state.windStrength !== undefined
        ? Math.max(0, Math.min(1, state.windStrength))
        : stormActive
          ? 0.5 + stormIntensity * 0.48
          : Math.max(0.05, (outdoor - 0.35) * 0.24);
    const gustLevel = Math.max(0, Math.min(1.15, baseWind * (0.56 + gustWave * 0.72)));

    // 3-Band Rainfall Levels (muffled roof/window patter indoors vs full open-air downpour outdoors + gust-driven rain sweeps)
    const rainActiveAmt = state.raining ? 1.0 : 0;
    const rainOutdoorScale = outdoors ? outdoor : Math.max(0.28, outdoor * 0.72);
    const rainGustSwell = 1.0 + gustLevel * 0.22;
    this.rainLowFilter?.frequency.setTargetAtTime(
      outdoors ? 620 + stormIntensity * 340 : 250 + stormIntensity * 95,
      now,
      0.22
    );
    this.rainLowGain?.gain.setTargetAtTime(
      rainActiveAmt * (0.15 + stormIntensity * 0.13) * rainOutdoorScale * master,
      now,
      0.16
    );
    this.rainMidFilter?.frequency.setTargetAtTime(
      outdoors ? 1380 + stormIntensity * 420 + gustLevel * 180 : 480 + stormIntensity * 130,
      now,
      0.22
    );
    this.rainMidGain?.gain.setTargetAtTime(
      rainActiveAmt *
        (outdoors
          ? (0.11 + stormIntensity * 0.1) * outdoor * rainGustSwell
          : (0.078 + stormIntensity * 0.042) * Math.max(0.45, outdoor)) *
        master,
      now,
      0.16
    );
    this.rainHighFilter?.frequency.setTargetAtTime(
      outdoors ? 3100 + stormIntensity * 900 + gustLevel * 320 : 1350,
      now,
      0.2
    );
    this.rainHighGain?.gain.setTargetAtTime(
      rainActiveAmt *
        (outdoors ? (0.088 + stormIntensity * 0.082) * outdoor * rainGustSwell : 0.015 * outdoor) *
        master,
      now,
      0.16
    );

    // Dynamic Wind Howl & Foliage Rustle (howls outside windows indoors, sweeps across valley outdoors)
    const windIndoorMuffle = outdoors ? outdoor : 0.22;
    this.windLowFilter?.frequency.setTargetAtTime(
      outdoors ? 155 + gustLevel * 290 : 120 + gustLevel * 115,
      now,
      0.24
    );
    this.windLowFilter?.Q.setTargetAtTime(
      stormActive ? 1.45 + gustLevel * 1.1 : 1.0,
      now,
      0.24
    );
    this.windLowGain?.gain.setTargetAtTime(
      (stormActive ? 0.038 + gustLevel * 0.135 : gustLevel * 0.04) * windIndoorMuffle * master,
      now,
      0.2
    );

    this.windHighFilter?.frequency.setTargetAtTime(
      outdoors ? 560 + gustLevel * 1040 : 350 + gustLevel * 240,
      now,
      0.24
    );
    this.windHighFilter?.Q.setTargetAtTime(
      outdoors ? 1.55 + gustLevel * 0.85 : 1.1,
      now,
      0.24
    );
    this.windHighGain?.gain.setTargetAtTime(
      (stormActive ? 0.022 + gustLevel * 0.092 : gustLevel * 0.024) *
        (outdoors ? outdoor : 0.16) *
        master,
      now,
      0.2
    );

    // Schedule storm events cleanly (droplet splatters, wind squall whooshes, & rolling thunder)
    if (stormActive && !this.wasStorming) {
      // Give players an immediate atmospheric distant thunder roll & squall soon after a storm begins
      this.nextThunderAt = now + 2.0 + Math.random() * 2.6;
      this.nextWindGustAt = now + 0.9 + Math.random() * 1.6;
      this.nextRainDropAt = now + 0.15;
    }
    this.wasStorming = stormActive;

    if (stormActive && !state.isPaused && master > 0.03) {
      if (this.nextRainDropAt < now - 2.0) this.nextRainDropAt = now + 0.05;
      if (this.nextWindGustAt < now - 3.0) this.nextWindGustAt = now + 0.8;
      if (this.nextThunderAt < now - 4.0) this.nextThunderAt = now + 2.5;

      if (state.raining && now >= this.nextRainDropAt) {
        const dropGap = Math.max(0.075, 0.24 - stormIntensity * 0.12);
        this.nextRainDropAt = now + dropGap + Math.random() * 0.18;
        if (outdoor > 0.45) {
          const dropVol = (0.018 + Math.random() * 0.022) * outdoor * duckMult;
          if (Math.random() < 0.62) {
            // Crisp micro-splatter of droplets on puddles, tin roofs & foliage
            this.playPinkNoise({
              filterType: 'bandpass',
              startFreq: 2100 + Math.random() * 1800,
              endFreq: 1300 + Math.random() * 700,
              q: 2.3,
              duration: 0.038 + Math.random() * 0.024,
              volume: dropVol * 1.35,
            });
          } else {
            // Resonant water droplet plink near eaves/puddles
            const dropFreq = 920 + Math.random() * 1350;
            this.playTone(
              dropFreq,
              dropFreq * (1.18 + Math.random() * 0.14),
              0.038,
              'sine',
              dropVol
            );
          }
        }
      }

      if (now >= this.nextWindGustAt) {
        const gustGap = Math.max(3.6, 8.2 - stormIntensity * 3.4);
        this.nextWindGustAt = now + gustGap + Math.random() * 4.5;
        if (gustLevel > 0.36) {
          this.playWindGust(Math.min(1.0, gustLevel * 0.9), outdoor);
        }
      }

      if (now >= this.nextThunderAt) {
        const thunderGap = Math.max(5.5, 11.5 - stormIntensity * 4.2);
        this.nextThunderAt = now + thunderGap + Math.random() * 9.5;
        const strikeIntensity = Math.min(1.0, 0.42 + stormIntensity * 0.38 + Math.random() * 0.3);
        // Lightning flashes first; thunder follows after speed-of-sound gap based on strike proximity
        this.onThunderCallback?.(strikeIntensity);
        const soundDelay = Math.max(0.06, (1.0 - strikeIntensity) * 0.42);
        this.playThunder(strikeIntensity, outdoor, soundDelay);
      }
    }

    // Warm Natural Car Engine + Smooth Gear Transitions + Tire Rolling Sound
    if (state.playerDriveActive && state.playerDriveKind === 'car') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const gearSpan = 3.6;
      const gearIdx = Math.min(5, Math.floor(spd / gearSpan));
      const gearFrac = spd < 0.25 ? 0 : (spd % gearSpan) / gearSpan;
      const rpm = spd < 0.25 ? 0.16 : 0.32 + gearFrac * 0.5 + gearIdx * 0.04;
      const freq1 = 52 + rpm * 105;
      this.carOsc1?.frequency.setTargetAtTime(freq1, now, 0.07);
      this.carOsc2?.frequency.setTargetAtTime(freq1 * 1.99, now, 0.07);
      this.carFilter?.frequency.setTargetAtTime(
        210 + rpm * 520 + (state.playerTurbo ? 220 : 0),
        now,
        0.08
      );
      this.carEngineGain?.gain.setTargetAtTime((0.068 + rpm * 0.055) * master, now, 0.07);
      this.carTireGain?.gain.setTargetAtTime(
        Math.min(0.13, (spd / 16) * 0.11) * master,
        now,
        0.08
      );
      this.carTurboOsc?.frequency.setTargetAtTime(
        420 + rpm * 560 + (state.playerTurbo ? 180 : 0),
        now,
        0.08
      );
      const turboGain = state.playerTurbo || spd > 10.5 ? (state.playerTurbo ? 0.018 : 0.008) : 0;
      this.carTurboGain?.gain.setTargetAtTime(turboGain * master, now, 0.08);
    } else {
      const carLevel = state.carProximity * state.outdoorFactor * master;
      const carRpmFactor = 0.85 + Math.min(1.15, state.carSpeed / 8.0);
      this.carOsc1?.frequency.setTargetAtTime(52 * carRpmFactor, now, 0.1);
      this.carOsc2?.frequency.setTargetAtTime(104 * carRpmFactor, now, 0.1);
      this.carFilter?.frequency.setTargetAtTime(195 + carRpmFactor * 210, now, 0.1);
      this.carEngineGain?.gain.setTargetAtTime(carLevel * 0.078, now, 0.09);
      this.carTireGain?.gain.setTargetAtTime(carLevel * 0.1, now, 0.09);
      this.carTurboGain?.gain.setTargetAtTime(0, now, 0.08);
    }

    // Warm 4-Stroke Bike / Scooter Exhaust Thrum
    if (
      state.playerDriveActive &&
      (state.playerDriveKind === 'motorbike' || state.playerDriveKind === 'scooter')
    ) {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const bikeBase = state.playerDriveKind === 'motorbike' ? 74 : 62;
      const bikeRpm = 0.82 + Math.min(1.55, spd / 8.5) + (state.playerTurbo ? 0.3 : 0);
      this.bikeOsc?.frequency.setTargetAtTime(bikeBase * bikeRpm, now, 0.06);
      this.bikeFilter?.frequency.setTargetAtTime(
        260 + Math.min(420, spd * 24) + (state.playerTurbo ? 260 : 0),
        now,
        0.07
      );
      this.bikeGain?.gain.setTargetAtTime(
        (0.058 + Math.min(0.055, spd * 0.0038) + (state.playerTurbo ? 0.018 : 0)) * master,
        now,
        0.06
      );
    } else {
      const bikeLevel = state.bikeProximity * state.outdoorFactor * master;
      const bikeRpmFactor = 0.85 + Math.min(1.1, state.bikeSpeed / 8.5);
      this.bikeOsc?.frequency.setTargetAtTime(66 * bikeRpmFactor, now, 0.09);
      this.bikeFilter?.frequency.setTargetAtTime(240 + bikeRpmFactor * 120, now, 0.09);
      this.bikeGain?.gain.setTargetAtTime(bikeLevel * 0.058, now, 0.09);
    }

    // Twin-Turbofan Jet Airliner Acoustic Blend
    if (state.playerDriveActive && state.playerDriveKind === 'plane') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const thrustNorm = Math.min(1.25, spd / 32);
      this.planeTurbineOsc?.frequency.setTargetAtTime(
        56 + thrustNorm * 62 + (state.playerTurbo ? 14 : 0),
        now,
        0.1
      );
      this.planeWhineOsc?.frequency.setTargetAtTime(
        380 + thrustNorm * 460 + (state.playerTurbo ? 120 : 0),
        now,
        0.11
      );
      this.planeJetFilter?.frequency.setTargetAtTime(
        460 + thrustNorm * 780 + (state.playerTurbo ? 240 : 0),
        now,
        0.1
      );
      this.planeJetGain?.gain.setTargetAtTime(
        (0.075 + thrustNorm * 0.14 + (state.playerTurbo ? 0.035 : 0)) * master,
        now,
        0.09
      );
    } else {
      this.planeJetGain?.gain.setTargetAtTime(0, now, 0.14);
    }

    // Natural Helicopter Rotor Chop + Aerodynamic Downwash
    if (state.playerDriveActive && state.playerDriveKind === 'helicopter') {
      const spd = Math.max(0, state.playerDriveSpeed ?? 0);
      const chopNorm = Math.min(1.2, spd / 22 + (state.playerTurbo ? 0.35 : 0.25));
      this.heliBladeOsc?.frequency.setTargetAtTime(42 + chopNorm * 18, now, 0.09);
      this.heliPulseLfo?.frequency.setTargetAtTime(10.5 + chopNorm * 5.2, now, 0.09);
      this.heliWashFilter?.frequency.setTargetAtTime(240 + chopNorm * 320, now, 0.09);
      this.heliGain?.gain.setTargetAtTime((0.095 + chopNorm * 0.085) * master, now, 0.09);
    } else {
      this.heliGain?.gain.setTargetAtTime(0, now, 0.14);
    }

    // Police Two-Tone Emergency Siren
    if (state.policeChaseActive && !state.isPaused) {
      const prox = Math.max(0.2, Math.min(1.0, state.policeProximity ?? 0.5));
      const hi = Math.floor(now * 2.4) % 2 === 0;
      this.sirenOsc?.frequency.setTargetAtTime(hi ? 880 : 655, now, 0.035);
      this.sirenGain?.gain.setTargetAtTime(prox * 0.12 * master, now, 0.06);
    } else {
      this.sirenGain?.gain.setTargetAtTime(0, now, 0.1);
    }

    // Natural Himalayan river flow acoustics + soft stream water gurgles + swimming strokes + daytime birdsong
    const baseRiverProx = state.isSwimming
      ? Math.max(0.88, state.riverProximity ?? 0)
      : (state.riverProximity ?? 0);
    const riverLevel = baseRiverProx * state.outdoorFactor * master;
    this.riverDeepGain?.gain.setTargetAtTime(riverLevel * 0.17, now, 0.15);
    this.riverGain?.gain.setTargetAtTime(riverLevel * 0.13, now, 0.15);

    if (!state.isPaused && master > 0.05) {
      if (baseRiverProx > 0.3 && state.outdoorFactor > 0.45 && now >= this.nextRiverGurgleAt) {
        this.nextRiverGurgleAt = now + 0.35 + Math.random() * 0.55;
        this.playNoise({
          filterType: 'bandpass',
          startFreq: 520 + Math.random() * 340,
          endFreq: 380 + Math.random() * 240,
          q: 2.2,
          duration: 0.14,
          volume: 0.035 * baseRiverProx * state.outdoorFactor,
        });
      }

      if (state.isSwimming && now >= this.nextSwimSplashAt) {
        const speedNorm = Math.min(1, (state.swimSpeed ?? 0) / 3.8);
        this.nextSwimSplashAt = now + (speedNorm > 0.15 ? 0.38 : 0.95);
        this.playNoise({
          filterType: 'bandpass',
          startFreq: speedNorm > 0.15 ? 1150 : 780,
          endFreq: 480,
          q: 1.4,
          duration: speedNorm > 0.15 ? 0.2 : 0.15,
          volume: speedNorm > 0.15 ? 0.11 : 0.05,
        });
        if (speedNorm > 0.15) {
          this.playTone(340, 210, 0.08, 'sine', 0.035);
        }
      }

      const birdFactor = state.birdFactor ?? 0;
      if (birdFactor > 0.15 && !state.raining && now >= this.nextBirdCallAt) {
        this.nextBirdCallAt = now + 2.2 + Math.random() * 3.1;
        this.playNaturalBirdCall(birdFactor * (state.playerDriveActive ? 0.45 : 1.0));
      }
    }
  }

  private ensurePrimedVoiceEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.primedVoiceEl) {
      const el = new Audio();
      el.setAttribute('playsinline', 'true');
      el.preload = 'auto';
      this.primedVoiceEl = el;
    }
    return this.primedVoiceEl;
  }

  public unlockAudio(force = false) {
    const ctx = this.getCtx(true, force);
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            if (this.musicEnabled && this.musicVolume > 0.001) {
              this.startBackgroundMusic();
            }
          })
          .catch(() => {});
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
      if (ctx.state === 'running' && this.musicEnabled && this.musicVolume > 0.001) {
        this.startBackgroundMusic();
      }
    }

    // Synchronously bless persistent HTMLAudioElement inside user gesture for post-fetch AI voice playback
    const el = this.ensurePrimedVoiceEl();
    if (el && !this.activeVoiceAudio) {
      try {
        el.muted = true;
        el.src = SILENT_WAV_DATA_URI;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (!this.activeVoiceAudio) {
              el.pause();
              el.currentTime = 0;
              el.muted = false;
            }
          }).catch(() => {
            el.muted = false;
          });
        } else {
          el.muted = false;
        }
      } catch {
        el.muted = false;
      }
    }
  }

  public stopVoiceAudio() {
    this.setVoiceDucking(false);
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
        this.activeVoiceAudio.onended = null;
        this.activeVoiceAudio.onerror = null;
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

  private ensureWavBytes(bytes: Uint8Array, mimeType = ''): Uint8Array {
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x41 &&
      bytes[10] === 0x56 &&
      bytes[11] === 0x45
    ) {
      return bytes;
    }
    // Wrap raw 16-bit LE mono PCM in a valid 44-byte RIFF WAV header
    const rateMatch = /rate=(\d+)/i.exec(mimeType);
    const sampleRate = rateMatch ? Math.max(8000, Math.min(96000, Number(rateMatch[1]))) : 24000;
    const header = new Uint8Array(44);
    const dv = new DataView(header.buffer);
    const writeStr = (off: number, s: string) => {
      for (let i = 0; i < s.length; i++) header[off + i] = s.charCodeAt(i);
    };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + bytes.length, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sampleRate, true);
    dv.setUint32(28, sampleRate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, bytes.length, true);
    const out = new Uint8Array(44 + bytes.length);
    out.set(header, 0);
    out.set(bytes, 44);
    return out;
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
    this.setVoiceDucking(true);

    const bin = window.atob(base64Wav);
    const rawBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      rawBytes[i] = bin.charCodeAt(i);
    }
    const bytes = this.ensureWavBytes(rawBytes, mimeType);
    const wavArrayBuffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(wavArrayBuffer).set(bytes);

    const ctx = this.getCtx(true, forcePlay);
    if (ctx) {
      try {
        if ((ctx.state as string) !== 'running') {
          await Promise.race([
            ctx.resume(),
            new Promise<void>((resolve) => window.setTimeout(resolve, 750)),
          ]);
        }
        const audioBuf = await ctx.decodeAudioData(wavArrayBuffer.slice(0));
        this.normalizeVoiceBuffer(audioBuf);
        if (ctx.state === 'running') {
          const src = ctx.createBufferSource();
          src.buffer = audioBuf;

          // Voice Clarity Chain: Rumble cut -> Presence boost (2.4kHz) -> Soft-knee Compressor -> Gain Boost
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
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              window.clearTimeout(safetyTimer);
              this.setVoiceDucking(false);
              if (this.activeVoiceSource === src) {
                this.activeVoiceSource = null;
              }
              resolve();
            };
            const safetyTimer = window.setTimeout(
              finish,
              Math.ceil((audioBuf.duration + 0.75) * 1000)
            );
            src.onended = finish;
            src.start(0);
          });
          return;
        }
      } catch {
        // Fall through to HTMLAudioElement playback
      }
    }

    const playViaAudioElement = async (srcUrl: string, revokeAfter: string | null) => {
      const audio = this.ensurePrimedVoiceEl() ?? new Audio();
      audio.muted = false;
      audio.volume = 1.0;
      audio.src = srcUrl;
      this.activeVoiceAudio = audio;

      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const cleanup = () => {
          this.setVoiceDucking(false);
          if (revokeAfter && this.activeVoiceUrl === revokeAfter) {
            try {
              URL.revokeObjectURL(revokeAfter);
            } catch {
              // ignore
            }
            this.activeVoiceUrl = null;
          }
          if (this.activeVoiceAudio === audio) {
            this.activeVoiceAudio = null;
          }
        };
        const doneOk = () => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve();
        };
        const doneErr = (err: Error) => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        };
        audio.onended = doneOk;
        audio.onerror = () => doneErr(new Error('Audio playback failed on this device.'));
        audio.play().catch((err) => {
          doneErr(
            err instanceof Error
              ? err
              : new Error('Tap "Play AI Voice" to listen.')
          );
        });
      });
    };

    const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
    const blobUrl = URL.createObjectURL(blob);
    this.activeVoiceUrl = blobUrl;
    try {
      await playViaAudioElement(blobUrl, blobUrl);
    } catch (blobErr) {
      // Fallback to data URI in case strict iframe/CSP blocks blob: media playback
      try {
        await playViaAudioElement(`data:audio/wav;base64,${base64Wav}`, null);
      } catch {
        throw blobErr;
      }
    }
  }

  public async speakTextFallback(text: string, lang = 'ne-NP'): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    this.stopVoiceAudio();
    this.setVoiceDucking(true);
    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(guardTimer);
        this.setVoiceDucking(false);
        resolve();
      };
      const guardTimer = window.setTimeout(
        finish,
        Math.max(3200, Math.min(10000, text.length * 95))
      );
      try {
        window.speechSynthesis.resume?.();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.volume = 1.0;
        utter.rate = 0.96;
        const voices = window.speechSynthesis.getVoices?.() ?? [];
        const langPrefix = lang.split('-')[0].toLowerCase();
        const match =
          voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (match) utter.voice = match;
        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
      } catch {
        finish();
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
    if (!this.enabled || this.volume <= 0.001) return;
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
    if (!this.enabled || this.volume <= 0.001) return;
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

  private playPinkNoise(opts: {
    filterType: BiquadFilterType;
    startFreq: number;
    midFreq?: number;
    endFreq?: number;
    q?: number;
    attack?: number;
    duration: number;
    volume: number;
    delay?: number;
  }) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(Math.max(30, opts.startFreq), now);
    if (opts.midFreq && opts.midFreq !== opts.startFreq) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.midFreq),
        now + opts.duration * 0.38
      );
    }
    if (opts.endFreq && opts.endFreq !== (opts.midFreq ?? opts.startFreq)) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.endFreq),
        now + opts.duration
      );
    }
    if (opts.q !== undefined) {
      filter.Q.setValueAtTime(opts.q, now);
    }

    const gain = ctx.createGain();
    const finalVol = Math.max(0.001, opts.volume * this.volume);
    const attack = Math.min(opts.duration * 0.45, opts.attack ?? Math.min(0.04, opts.duration * 0.22));
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalVol, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, Math.random() * 2.5);
    src.stop(now + opts.duration + 0.04);
  }

  public playWindGust(intensity = 0.7, outdoorFactor = 1.0) {
    if (!this.enabled || this.volume <= 0.001) return;
    const duck = this.voiceDucking ? 0.18 : 1.0;
    const outScale = outdoorFactor > 0.65 ? outdoorFactor : 0.26 * outdoorFactor + 0.1;
    const level = Math.max(0.15, Math.min(1.0, intensity)) * outScale * duck;
    const dur = 1.7 + Math.random() * 1.1;

    // Sweeping air squall rising & receding across valley trees
    this.playPinkNoise({
      filterType: 'bandpass',
      startFreq: 210 + Math.random() * 90,
      midFreq: outdoorFactor > 0.65 ? 580 + intensity * 380 : 280 + intensity * 120,
      endFreq: 190,
      q: outdoorFactor > 0.65 ? 1.85 : 1.25,
      attack: dur * 0.34,
      duration: dur,
      volume: 0.115 * level,
    });

    // Subtle high-eave whistle on strong gusts outdoors
    if (intensity > 0.52 && outdoorFactor > 0.6) {
      this.playPinkNoise({
        filterType: 'bandpass',
        startFreq: 720,
        midFreq: 1280 + Math.random() * 320,
        endFreq: 640,
        q: 3.1,
        attack: dur * 0.3,
        duration: dur * 0.85,
        volume: 0.042 * level,
        delay: 0.12,
      });
    }
  }

  public playThunder(intensity = 0.8, outdoorFactor = 1.0, delayOffset = 0) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;

    const duck = this.voiceDucking ? 0.18 : 1.0;
    const scale = Math.max(0.25, Math.min(1.0, intensity));
    const outdoors = outdoorFactor > 0.65;
    const rumbleOutdoor = outdoors ? outdoorFactor : 0.45 + outdoorFactor * 0.35;
    const crackOutdoor = outdoors ? outdoorFactor : 0.18 * outdoorFactor;

    // 1. Sharp Electrostatic Crack / Air Tear (close strikes outdoors)
    if (scale > 0.56 && crackOutdoor > 0.08) {
      this.playPinkNoise({
        filterType: 'bandpass',
        startFreq: 1450 + Math.random() * 450,
        midFreq: 620,
        endFreq: 180,
        q: 0.95,
        attack: 0.012,
        duration: 0.24 + Math.random() * 0.1,
        volume: 0.18 * scale * crackOutdoor * duck,
        delay: delayOffset,
      });
    }

    // 2. Deep Sub-Bass Pressure Shockwave + Heavy Rolling Body
    const boomDur = 1.65 + scale * 0.85;
    this.playTone(
      52 + Math.random() * 10,
      24,
      boomDur,
      'sine',
      0.22 * scale * rumbleOutdoor * duck,
      delayOffset + 0.02
    );
    this.playPinkNoise({
      filterType: 'lowpass',
      startFreq: outdoors ? 360 + scale * 180 : 150 + scale * 60,
      midFreq: outdoors ? 185 : 95,
      endFreq: 42,
      attack: 0.07,
      duration: 2.2 + scale * 0.9,
      volume: 0.3 * scale * rumbleOutdoor * duck,
      delay: delayOffset + 0.04,
    });

    // 3. Delayed Himalayan Valley Rolling Echo Tails
    const echo1Delay = delayOffset + 0.42 + Math.random() * 0.28;
    this.playPinkNoise({
      filterType: 'lowpass',
      startFreq: outdoors ? 280 : 130,
      endFreq: 48,
      attack: 0.16,
      duration: 1.9 + Math.random() * 0.6,
      volume: 0.19 * scale * rumbleOutdoor * duck,
      delay: echo1Delay,
    });

    if (scale > 0.5) {
      const echo2Delay = echo1Delay + 0.65 + Math.random() * 0.45;
      this.playPinkNoise({
        filterType: 'lowpass',
        startFreq: outdoors ? 175 : 95,
        endFreq: 38,
        attack: 0.24,
        duration: 2.1 + Math.random() * 0.7,
        volume: 0.12 * scale * rumbleOutdoor * duck,
        delay: echo2Delay,
      });
    }
  }

  playTap() {
    // Tactile modern soft-pop UI click + subtle warm sub thump
    this.playTone(215, 92, 0.048, 'sine', 0.095, 0);
    this.playTone(760, 1140, 0.052, 'triangle', 0.08, 0);
  }

  playCoin() {
    // Crisp sparkling modern reward bell + warm bass pulse
    this.playTone(175, 110, 0.09, 'sine', 0.11, 0);
    this.playTone(987.77, 987.77, 0.09, 'sine', 0.13, 0);
    this.playTone(1318.51, 1318.51, 0.22, 'sine', 0.14, 0.065);
    this.playTone(1975.53, 1975.53, 0.16, 'sine', 0.06, 0.075);
  }

  playSuccess() {
    // Uplifting modern Maj9 chime with warm bass anchor
    this.playTone(130.81, 130.81, 0.32, 'sine', 0.13, 0);
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.11, 0);
    this.playTone(659.25, 659.25, 0.14, 'triangle', 0.115, 0.07);
    this.playTone(783.99, 783.99, 0.22, 'triangle', 0.12, 0.14);
    this.playTone(1174.66, 1174.66, 0.32, 'sine', 0.09, 0.2);
  }

  playLevelUp() {
    // Celebratory modern synth chord fanfare + deep warm sub swell
    this.playTone(130.81, 130.81, 0.65, 'sine', 0.17, 0);
    this.playTone(261.63, 261.63, 0.55, 'triangle', 0.11, 0.02);
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.26, i >= 4 ? 'sine' : 'triangle', 0.13, i * 0.075);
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
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 1650,
      endFreq: 950,
      q: 2.2,
      duration: 0.035,
      volume: 0.09,
    });
    this.playTone(587.33, 587.33, 0.11, 'triangle', 0.09, 0.05);
    this.playTone(880, 880, 0.16, 'sine', 0.09, 0.12);
  }

  playTvShowChime() {
    this.playTone(440, 440, 0.1, 'sine', 0.09, 0);
    this.playTone(554.37, 554.37, 0.1, 'sine', 0.09, 0.08);
    this.playTone(659.25, 659.25, 0.2, 'sine', 0.11, 0.16);
  }

  public startTvChannelAudio(channel: number) {
    const ch = Math.max(0, Math.min(2, channel));
    this.stopTvChannelAudio();
    if (!this.enabled) return;
    this.tvChannelActive = ch;
    this.tvStep = 0;
    this.setVoiceDucking(true);

    const runStep = () => {
      if (!this.enabled || this.tvChannelActive === null) return;
      const step = this.tvStep++;
      const s16 = step % 16;

      if (this.tvChannelActive === 0) {
        // Channel 0: Bollywood Action Blockbuster (Heroic Brass + Dramatic Chase Bass + Stunt Explosion!)
        if (s16 === 0 || s16 === 6 || s16 === 10) {
          this.playTone(146.83, 110, 0.22, 'sawtooth', 0.08, 0);
          this.playTone(293.66, 293.66, 0.18, 'triangle', 0.09, 0);
        } else if (s16 === 3 || s16 === 12) {
          this.playTone(349.23, 392.0, 0.16, 'triangle', 0.08, 0);
        }
        if (s16 % 4 === 0) {
          this.playTone(95, 42, 0.14, 'sine', 0.13, 0);
        }
        if (s16 === 8) {
          this.playNoise({
            filterType: 'lowpass',
            startFreq: 920,
            endFreq: 130,
            duration: 0.38,
            volume: 0.14,
          });
        }
      } else if (this.tvChannelActive === 1) {
        // Channel 1: 128 BPM Bollywood Dance & Music Groove (Dholki Kick + Backbeat Clap + Desi Synth Melody!)
        if (s16 === 0 || s16 === 3 || s16 === 6 || s16 === 8 || s16 === 11) {
          this.playTone(135, 48, 0.12, 'sine', 0.15, 0);
        }
        if (s16 === 4 || s16 === 12) {
          this.playNoise({
            filterType: 'bandpass',
            startFreq: 2100,
            endFreq: 950,
            q: 1.4,
            duration: 0.075,
            volume: 0.12,
          });
        }
        const danceMelody: (number | null)[] = [
          587.33, 659.25, 783.99, null, 880.0, 783.99, 659.25, 587.33,
          739.99, 880.0, 987.77, null, 880.0, 783.99, 659.25, 587.33,
        ];
        const note = danceMelody[s16];
        if (note) {
          this.playTone(note, note * 1.004, 0.18, 'triangle', 0.1, 0);
          this.playTone(note * 0.5, note * 0.5, 0.16, 'sine', 0.06, 0);
        }
      } else {
        // Channel 2: Live TV News 24x7 (Breaking News Jingle + Studio Teleprinter Pulse)
        const newsJingle: (number | null)[] = [
          659.25, null, 659.25, 783.99, 987.77, null, 880.0, null,
          null, null, null, null, null, null, null, null,
        ];
        const nf = newsJingle[s16];
        if (nf) {
          this.playTone(nf, nf, 0.15, 'triangle', 0.11, 0);
          this.playTone(nf * 1.5, nf * 1.5, 0.12, 'sine', 0.05, 0);
        } else if (s16 % 2 === 0) {
          // Subtle live newsroom broadcast ticker pulse
          this.playTone(1320, 1320, 0.032, 'sine', 0.025, 0);
        }
      }
    };

    runStep();
    this.tvAudioTimerId = window.setInterval(runStep, 235);
  }

  public stopTvChannelAudio() {
    if (this.tvAudioTimerId !== null) {
      window.clearInterval(this.tvAudioTimerId);
      this.tvAudioTimerId = null;
    }
    if (this.tvChannelActive !== null) {
      this.tvChannelActive = null;
      this.setVoiceDucking(false);
    }
  }

  playMeow() {
    this.playTone(580, 840, 0.16, 'triangle', 0.1, 0);
    this.playTone(840, 480, 0.22, 'sine', 0.1, 0.14);
  }

  playCatPurr() {
    for (let i = 0; i < 4; i++) {
      this.playTone(98 + (i % 2) * 14, 118, 0.1, 'triangle', 0.075, i * 0.11);
    }
    this.playTone(620, 790, 0.14, 'sine', 0.06, 0.05);
  }

  playKibblePour() {
    for (let i = 0; i < 5; i++) {
      const delay = i * 0.052;
      this.playNoise({
        filterType: 'bandpass',
        startFreq: 1850 + i * 240,
        endFreq: 950,
        q: 2.2,
        duration: 0.048,
        volume: 0.085,
        delay,
      });
      this.playTone(1150 + i * 160, 880 + i * 90, 0.04, 'triangle', 0.045, delay);
    }
  }

  playBark() {
    this.playTone(230, 125, 0.1, 'triangle', 0.12, 0);
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 520,
      endFreq: 260,
      q: 1.8,
      duration: 0.08,
      volume: 0.09,
      delay: 0.01,
    });
    this.playTone(255, 120, 0.11, 'triangle', 0.11, 0.14);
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
    this.playTone(620, 940, 0.12, 'sine', 0.05, 0.03);
    this.playTone(980, 1280, 0.09, 'sine', 0.04, 0.14);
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

  playCameraShutter() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 2800,
      endFreq: 1100,
      q: 1.8,
      duration: 0.055,
      volume: 0.16,
    });
    this.playTone(1420, 680, 0.04, 'triangle', 0.08, 0);
    this.playNoise({
      filterType: 'highpass',
      startFreq: 2100,
      endFreq: 1600,
      q: 1.2,
      duration: 0.04,
      volume: 0.1,
      delay: 0.065,
    });
  }

  private triggerHornPulse(
    ctx: AudioContext,
    f1: number,
    f2: number,
    duration: number,
    volume: number,
    delay: number,
    formantHz = 1150
  ) {
    const t0 = ctx.currentTime + delay;
    const tEnd = t0 + duration;

    // Dual diaphragm reed tones (brassy sawtooth + rich triangle fundamental)
    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(f1, t0);
    oscA.frequency.exponentialRampToValueAtTime(f1 * 0.992, tEnd);

    const oscB = ctx.createOscillator();
    oscB.type = 'sawtooth';
    oscB.frequency.setValueAtTime(f2, t0);
    oscB.frequency.exponentialRampToValueAtTime(f2 * 0.994, tEnd);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(f1 * 0.5, t0);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    // Automotive horn acoustic shell resonance (bandpass formant + high-cut smoothness)
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(formantHz, t0);
    formant.Q.value = 1.55;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2650, t0);

    const env = ctx.createGain();
    const peak = Math.max(0.001, volume * this.volume);
    const attack = Math.min(0.014, duration * 0.25);
    const releaseStart = Math.max(t0 + attack, tEnd - 0.042);
    env.gain.setValueAtTime(0.001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    env.gain.setValueAtTime(peak * 0.92, releaseStart);
    env.gain.exponentialRampToValueAtTime(0.001, tEnd);

    oscA.connect(formant);
    oscB.connect(formant);
    oscSub.connect(subGain);
    subGain.connect(formant);
    formant.connect(lp);
    lp.connect(env);
    env.connect(ctx.destination);

    oscA.start(t0);
    oscB.start(t0);
    oscSub.start(t0);
    oscA.stop(tEnd + 0.02);
    oscB.stop(tEnd + 0.02);
    oscSub.stop(tEnd + 0.02);
  }

  playCarHorn(pitchMult = 1, duration = 0.24, doubleHonk = false) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const f1 = 405 * pitchMult;
    const f2 = 508 * pitchMult;
    if (doubleHonk) {
      this.triggerHornPulse(ctx, f1, f2, 0.11, 0.19, 0, 1180);
      this.triggerHornPulse(ctx, f1, f2, Math.max(0.18, duration), 0.21, 0.155, 1180);
    } else {
      this.triggerHornPulse(ctx, f1, f2, duration, 0.21, 0, 1180);
    }
  }

  playBikeHorn(pitchMult = 1) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const f1 = 560 * pitchMult;
    const f2 = 745 * pitchMult;
    this.triggerHornPulse(ctx, f1, f2, 0.15, 0.16, 0, 1420);
  }

  playEngineRev(
    kind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' = 'car',
    intensity = 1.0
  ) {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const scale = Math.max(0.35, Math.min(1.2, intensity));

    if (kind === 'plane' || kind === 'helicopter') {
      const dur = 0.92;
      const peakT = now + 0.42;
      const endT = now + dur;
      const coreOsc = ctx.createOscillator();
      coreOsc.type = 'sawtooth';
      const baseF = kind === 'plane' ? 54 : 44;
      coreOsc.frequency.setValueAtTime(baseF, now);
      coreOsc.frequency.exponentialRampToValueAtTime(baseF * (1.85 + 0.45 * scale), peakT);
      coreOsc.frequency.exponentialRampToValueAtTime(baseF * 1.28, endT);

      const whineOsc = ctx.createOscillator();
      whineOsc.type = 'sine';
      whineOsc.frequency.setValueAtTime(kind === 'plane' ? 390 : 185, now);
      whineOsc.frequency.exponentialRampToValueAtTime(
        kind === 'plane' ? 920 : 340,
        peakT
      );
      whineOsc.frequency.exponentialRampToValueAtTime(kind === 'plane' ? 540 : 220, endT);

      const whineTrim = ctx.createGain();
      whineTrim.gain.value = 0.22;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1450, peakT);
      filter.frequency.exponentialRampToValueAtTime(420, endT);

      const env = ctx.createGain();
      const peakGain = 0.12 * scale * this.volume;
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.16);
      env.gain.exponentialRampToValueAtTime(0.001, endT);

      coreOsc.connect(filter);
      whineOsc.connect(whineTrim);
      whineTrim.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      coreOsc.start(now);
      whineOsc.start(now);
      coreOsc.stop(endT + 0.03);
      whineOsc.stop(endT + 0.03);

      this.playNoise({
        filterType: 'bandpass',
        startFreq: 380,
        endFreq: kind === 'plane' ? 1450 : 720,
        q: 0.9,
        duration: 0.65,
        volume: 0.08 * scale,
      });
      return;
    }

    // Ground Vehicle Engine Revving (Ignition / Downshift / Throttle Punch)
    const dur = kind === 'car' ? 0.68 : 0.56;
    const peakT = now + dur * 0.38;
    const endT = now + dur;
    const idleF = kind === 'car' ? 56 : kind === 'motorbike' ? 76 : 64;
    const redlineMult = kind === 'car' ? 2.85 : kind === 'motorbike' ? 3.15 : 2.65;
    const peakF = idleF * (1.7 + (redlineMult - 1.7) * scale);

    // Primary firing cylinder waveform + sub-harmonic rumble + 2nd harmonic growl
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(idleF, now);
    osc1.frequency.exponentialRampToValueAtTime(peakF, peakT);
    osc1.frequency.exponentialRampToValueAtTime(idleF * 1.24, endT);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(idleF * 2.01, now);
    osc2.frequency.exponentialRampToValueAtTime(peakF * 2.01, peakT);
    osc2.frequency.exponentialRampToValueAtTime(idleF * 2.48, endT);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.45;

    const subOsc = ctx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(idleF * 0.5, now);
    subOsc.frequency.exponentialRampToValueAtTime(peakF * 0.5, peakT);
    subOsc.frequency.exponentialRampToValueAtTime(idleF * 0.62, endT);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    // Resonant sweeping exhaust filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = kind === 'car' ? 2.4 : 2.1;
    filter.frequency.setValueAtTime(kind === 'car' ? 210 : 270, now);
    filter.frequency.exponentialRampToValueAtTime(kind === 'car' ? 1320 : 1480, peakT);
    filter.frequency.exponentialRampToValueAtTime(290, endT);

    const env = ctx.createGain();
    const peakGain = Math.max(0.001, (kind === 'car' ? 0.145 : 0.12) * scale * this.volume);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
    env.gain.setValueAtTime(peakGain * 0.92, peakT);
    env.gain.exponentialRampToValueAtTime(0.001, endT);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    osc1.stop(endT + 0.02);
    osc2.stop(endT + 0.02);
    subOsc.stop(endT + 0.02);

    // Subtle air-intake induction rush on throttle snap
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 420,
      endFreq: 1380,
      q: 1.3,
      duration: 0.34,
      volume: 0.045 * scale,
      delay: 0.02,
    });
  }

  playJetTakeoffChime() {
    this.playTone(587.33, 587.33, 0.16, 'sine', 0.11, 0);
    this.playTone(783.99, 783.99, 0.24, 'sine', 0.12, 0.14);
  }

  playCarCrash() {
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 950,
      endFreq: 140,
      duration: 0.42,
      volume: 0.26,
    });
    this.playTone(115, 42, 0.28, 'triangle', 0.16, 0);
    this.playTone(360, 150, 0.15, 'triangle', 0.08, 0.03);
  }

  playVehicleExplosion(proximity = 1.0) {
    const scale = Math.max(0.18, Math.min(1.0, proximity));
    this.playTone(88, 22, 0.78, 'sine', 0.34 * scale, 0);
    this.playTone(135, 34, 0.52, 'triangle', 0.2 * scale, 0.02);
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 1650,
      endFreq: 110,
      duration: 1.15,
      volume: 0.36 * scale,
      delay: 0,
    });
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
      startFreq: 2200 + Math.random() * 1400,
      endFreq: 1100,
      q: 2.4,
      duration: 0.11,
      volume: vol,
    });
  }

  playPedestrianFall() {
    this.playTone(340, 145, 0.18, 'sine', 0.09, 0);
    this.playNoise({
      filterType: 'lowpass',
      startFreq: 400,
      endFreq: 130,
      duration: 0.16,
      volume: 0.11,
      delay: 0.05,
    });
  }

  playPoliceAlert() {
    this.playTone(880, 660, 0.18, 'triangle', 0.15, 0);
    this.playTone(660, 920, 0.2, 'triangle', 0.15, 0.18);
  }

  playPoliceFine() {
    this.playTone(440, 310, 0.18, 'triangle', 0.12, 0);
    this.playTone(310, 210, 0.28, 'triangle', 0.12, 0.16);
  }

  playCameraClick() {
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 2100,
      endFreq: 1100,
      q: 2.0,
      duration: 0.045,
      volume: 0.12,
    });
  }

  playJump() {
    // Snappy bouncy modern whoosh-pop
    this.playTone(195, 520, 0.13, 'sine', 0.11, 0);
    this.playNoise({
      filterType: 'bandpass',
      startFreq: 900,
      endFreq: 1800,
      q: 1.4,
      duration: 0.08,
      volume: 0.045,
    });
  }

  playFestivalBeat(laneIdx: number, quality: 'perfect' | 'good' | 'miss') {
    if (quality === 'miss') {
      this.playTone(150, 95, 0.12, 'triangle', 0.07);
      return;
    }
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = scale[Math.abs(laneIdx) % scale.length];
    // Punchy modern sub-kick thump + crisp festive shimmer tone
    this.playTone(125, 52, 0.14, 'sine', quality === 'perfect' ? 0.18 : 0.11, 0);
    this.playTone(
      freq,
      quality === 'perfect' ? freq * 1.02 : freq,
      quality === 'perfect' ? 0.2 : 0.13,
      'triangle',
      quality === 'perfect' ? 0.13 : 0.08,
      0.008
    );
  }

  playFestivalServe() {
    this.playTone(146.83, 98, 0.11, 'sine', 0.11, 0);
    this.playTone(659.25, 659.25, 0.09, 'sine', 0.11, 0);
    this.playTone(987.77, 1046.5, 0.18, 'triangle', 0.12, 0.065);
  }
}

export const sound = new SoundEngine();
