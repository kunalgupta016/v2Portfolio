/**
 * Procedural WebAudio synthesizer for "Bharat Blade: Kashmir - Vale of Harud".
 * Generates punchy SFX and Kashmiri Santoor / Tabla-Daf / Tanpura ambience without external audio files.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private echoInput: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  private ambientActive = false;
  private santoorTimer: number | null = null;
  private tablaTimer: number | null = null;
  private tablaBeat = 0;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneOsc3: OscillatorNode | null = null;

  // Pahadi / Bhairavi Kashmiri scale frequencies (D4, Eb4/E4, F#4, G4, A4, Bb4/B4, D5, E5, F#5)
  private readonly santoorNotes = [293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 587.33, 659.25, 739.99];

  public init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.9;
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Subtle delay-based stereo/echo reverb bus
      this.echoInput = this.ctx.createGain();
      this.echoInput.gain.value = 0.28;

      const delayL = this.ctx.createDelay(1.0);
      delayL.delayTime.value = 0.17;
      const delayR = this.ctx.createDelay(1.0);
      delayR.delayTime.value = 0.26;

      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.32;

      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 2200;

      this.echoInput.connect(delayL);
      delayL.connect(echoFilter);
      echoFilter.connect(delayR);
      delayR.connect(feedback);
      feedback.connect(delayL);

      delayL.connect(this.masterGain);
      delayR.connect(this.masterGain);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.34;
      this.ambientGain.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser will resume on next user gesture
      });
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureReady(): { ctx: AudioContext; out: GainNode; echo: GainNode | null } | null {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return { ctx: this.ctx, out: this.masterGain, echo: this.echoInput };
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.0;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    gainPeak: number,
    q = 1.2,
    sendToEcho = false
  ): void {
    const ready = this.ensureReady();
    if (!ready || !this.noiseBuffer) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    if (sendToEcho && echo) {
      gain.connect(echo);
    }

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private playSubThump(freqStart: number, freqEnd: number, duration: number, peak: number): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, freqEnd), now + duration);

    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playMetallicShimmer(carrierFreq: number, modFreq: number, duration: number, peak: number): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const outGain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(carrierFreq, now);
    carrier.frequency.exponentialRampToValueAtTime(carrierFreq * 0.72, now + duration);

    mod.type = 'triangle';
    mod.frequency.setValueAtTime(modFreq, now);
    modGain.gain.setValueAtTime(carrierFreq * 0.65, now);
    modGain.gain.exponentialRampToValueAtTime(10, now + duration);

    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(peak, now + 0.008);
    outGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(out);
    if (echo) {
      outGain.connect(echo);
    }

    mod.start(now);
    carrier.start(now);
    mod.stop(now + duration + 0.02);
    carrier.stop(now + duration + 0.02);
  }

  public playJump(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.13);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.16);
    this.playNoiseBurst(0.09, 'highpass', 1200, 2600, 0.08, 0.9);
  }

  public playRoll(): void {
    this.playNoiseBurst(0.18, 'bandpass', 1100, 280, 0.24, 1.5, true);
    this.playSubThump(130, 58, 0.12, 0.16);
  }

  public playSlash(comboStep: number): void {
    const pitchBoost = comboStep * 360;
    // Filtered noise swoosh
    this.playNoiseBurst(
      0.16,
      'bandpass',
      3000 + pitchBoost,
      540 + comboStep * 120,
      0.28,
      1.7,
      true
    );
    // Sub-bass punch
    this.playSubThump(145 + comboStep * 18, 52, 0.11, 0.2);
    // Metallic Talwar FM shimmer
    this.playMetallicShimmer(1320 + comboStep * 220, 410 + comboStep * 70, 0.14, 0.13);
  }

  public playHit(isCrit: boolean): void {
    const ready = this.ensureReady();
    if (!ready) return;

    // Sub-bass thump + body crunch
    this.playSubThump(isCrit ? 190 : 140, 38, isCrit ? 0.19 : 0.13, isCrit ? 0.42 : 0.3);
    this.playNoiseBurst(isCrit ? 0.15 : 0.1, 'bandpass', isCrit ? 2100 : 1400, 220, isCrit ? 0.34 : 0.22, 1.2, true);

    if (isCrit) {
      // Crisp metallic ring on critical Talwar strike
      this.playMetallicShimmer(1680, 530, 0.22, 0.18);
    }
  }

  public playChakram(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    this.playMetallicShimmer(1240, 620, 0.24, 0.18);
    this.playNoiseBurst(0.18, 'bandpass', 2400, 1400, 0.14, 2.5, true);
  }

  public playHeal(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const notes = [392.0, 493.88, 587.33, 739.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

      osc.connect(gain);
      gain.connect(out);
      if (echo) gain.connect(echo);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public playTelegraph(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.11);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(out);
    if (echo) gain.connect(echo);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playPlayerHurt(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    this.playSubThump(170, 46, 0.24, 0.36);
    this.playNoiseBurst(0.18, 'lowpass', 950, 180, 0.28, 1.1);
  }

  public playBossRoar(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(96, now);
    osc1.frequency.exponentialRampToValueAtTime(42, now + 0.95);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(144, now);
    osc2.frequency.exponentialRampToValueAtTime(63, now + 0.95);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(640, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.95);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(gain);
    gain.connect(out);
    if (echo) gain.connect(echo);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.02);
    osc2.stop(now + 1.02);

    this.playSubThump(90, 32, 0.55, 0.38);
    this.playMetallicShimmer(310, 118, 0.55, 0.14);
    this.playNoiseBurst(0.75, 'bandpass', 420, 110, 0.24, 1.4, true);
  }

  public playPickup(): void {
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out, echo } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(783.99, now);
    osc.frequency.setValueAtTime(1174.66, now + 0.055);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(out);
    if (echo) gain.connect(echo);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public startAmbient(): void {
    if (this.ambientActive) return;
    this.init();
    if (!this.ctx || !this.ambientGain) return;

    this.ambientActive = true;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Warm Kashmiri Tanpura drone (D2 + A2 + D3 harmonic)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 390;
    lp.connect(this.ambientGain);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, now);
    droneGain.gain.linearRampToValueAtTime(0.16, now + 1.4);
    droneGain.connect(lp);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 73.42; // D2

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0; // A2

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = 146.83; // D3

    osc1.connect(droneGain);
    osc2.connect(droneGain);
    osc3.connect(droneGain);
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;
    this.droneOsc3 = osc3;

    // Kashmiri Santoor phrases
    const scheduleNextPluck = (): void => {
      if (!this.ambientActive) return;
      this.playSantoorPluck();
      const delayMs = 1900 + Math.random() * 2100;
      this.santoorTimer = window.setTimeout(scheduleNextPluck, delayMs);
    };
    this.santoorTimer = window.setTimeout(scheduleNextPluck, 900);

    // Soft Kashmiri Tabla / Daf rhythmic pulse
    this.tablaBeat = 0;
    const scheduleTabla = (): void => {
      if (!this.ambientActive) return;
      this.playTablaDafBeat(this.tablaBeat);
      this.tablaBeat = (this.tablaBeat + 1) % 8;
      this.tablaTimer = window.setTimeout(scheduleTabla, 420);
    };
    this.tablaTimer = window.setTimeout(scheduleTabla, 1200);
  }

  private playSantoorPluck(): void {
    if (!this.ambientActive || !this.ctx || !this.ambientGain || this.muted) return;
    if (this.ctx.state !== 'running') return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const baseFreq = this.santoorNotes[Math.floor(Math.random() * this.santoorNotes.length)];

    const playString = (freq: number, startTime: number, amp: number): void => {
      if (!this.ambientGain) return;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, startTime);

      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(freq * 2.003, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, startTime);
      filter.frequency.exponentialRampToValueAtTime(520, startTime + 1.5);

      gain.gain.setValueAtTime(0.0005, startTime);
      gain.gain.linearRampToValueAtTime(amp, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 1.8);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);
      if (this.echoInput) {
        gain.connect(this.echoInput);
      }

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + 1.85);
      oscB.stop(startTime + 1.85);
    };

    playString(baseFreq, now, 0.22);
    if (Math.random() < 0.55) {
      const graceFreq = this.santoorNotes[Math.floor(Math.random() * this.santoorNotes.length)];
      playString(graceFreq, now + 0.22, 0.13);
    }
  }

  private playTablaDafBeat(beat: number): void {
    if (!this.ambientActive || !this.ctx || !this.ambientGain || this.muted) return;
    if (this.ctx.state !== 'running') return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Gentle 8-beat Keherwa/Daf pulse: strong Bayan bass on 0 & 4, soft Dayan/Daf tap on 2, 5, 6
    if (beat === 0 || beat === 4) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(beat === 0 ? 116 : 98, now);
      osc.frequency.exponentialRampToValueAtTime(54, now + 0.18);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(beat === 0 ? 0.16 : 0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if ((beat === 2 || beat === 5 || beat === 6) && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = beat === 6 ? 1850 : 1200;
      bp.Q.value = 3.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.ambientGain);
      src.start(now);
      src.stop(now + 0.09);
    }
  }

  public stopAmbient(): void {
    this.ambientActive = false;
    if (this.santoorTimer !== null) {
      window.clearTimeout(this.santoorTimer);
      this.santoorTimer = null;
    }
    if (this.tablaTimer !== null) {
      window.clearTimeout(this.tablaTimer);
      this.tablaTimer = null;
    }
    for (const osc of [this.droneOsc1, this.droneOsc2, this.droneOsc3]) {
      if (osc) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped
        }
      }
    }
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneOsc3 = null;
  }
}

export const Sound = new SoundEngine();
