import type { SoundTheme } from '../types/game';

/**
 * 4 Distinct Warm Audio Themes for Swing Rush:
 * - himalayan: Airy Raga Bhupali flute/bamboo chimes (calm 720ms)
 * - jungle: Upbeat percussive wooden kalimba groove (420ms)
 * - zen: Deep resonant temple bells & wind (spacious 950ms)
 * - synth: Warm low-pass filtered lo-fi chill chords (560ms)
 */

interface ThemeProfile {
  scale: number[];
  droneHz: number;
  intervalMs: number;
  pattern: number[];
  oscType: OscillatorType;
  noteDur: number;
  filterHz: number;
  chordPad: boolean;
}

const THEME_PROFILES: Record<SoundTheme, ThemeProfile> = {
  himalayan: {
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
    droneHz: 130.81,
    intervalMs: 720,
    pattern: [0, 2, 4, 5, 4, 2, 1, 3],
    oscType: 'sine',
    noteDur: 0.9,
    filterHz: 2100,
    chordPad: false,
  },
  jungle: {
    scale: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99],
    droneHz: 146.83,
    intervalMs: 420,
    pattern: [0, 3, 2, 4, 5, 3, 1, 4, 2, 0],
    oscType: 'triangle',
    noteDur: 0.35,
    filterHz: 1850,
    chordPad: false,
  },
  zen: {
    scale: [220.0, 277.18, 329.63, 415.3, 493.88, 554.37, 659.25, 830.61],
    droneHz: 110.0,
    intervalMs: 950,
    pattern: [0, 4, 2, 5, 3, 6, 4, 1],
    oscType: 'sine',
    noteDur: 1.75,
    filterHz: 2400,
    chordPad: true,
  },
  synth: {
    scale: [174.61, 220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25],
    droneHz: 174.61,
    intervalMs: 560,
    pattern: [0, 2, 4, 3, 1, 4, 5, 2],
    oscType: 'sawtooth',
    noteDur: 0.65,
    filterHz: 1150,
    chordPad: true,
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxFilter: BiquadFilterNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private volume = 0.7;
  private userMuted = false;
  private adMuted = false;
  private platformMuted = false;
  private musicEnabled = true;
  private theme: SoundTheme = 'himalayan';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);

      this.sfxFilter = this.ctx.createBiquadFilter();
      this.sfxFilter.type = 'lowpass';
      this.sfxFilter.frequency.value = THEME_PROFILES[this.theme].filterHz;
      this.sfxFilter.Q.value = 0.7;
      this.sfxFilter.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.24 : 0;
      this.musicGain.connect(this.sfxFilter);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.applyGain();
      this.startAmbientMusic();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  unlock(): void {
    this.ensureContext();
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyGain();
  }

  setUserMuted(muted: boolean): void {
    this.userMuted = muted;
    this.applyGain();
  }

  setAdMuted(muted: boolean): void {
    this.adMuted = muted;
    this.applyGain();
  }

  setPlatformMuted(muted: boolean): void {
    this.platformMuted = muted;
    this.applyGain();
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.24 : 0, this.ctx.currentTime, 0.06);
    }
  }

  setSoundTheme(theme: SoundTheme): void {
    this.theme = theme;
    if (this.sfxFilter && this.ctx) {
      this.sfxFilter.frequency.setTargetAtTime(
        THEME_PROFILES[theme].filterHz,
        this.ctx.currentTime,
        0.05
      );
    }
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.musicStep = 0;
      this.startAmbientMusic();
    }
  }

  previewTheme(): void {
    this.unlock();
    const prof = THEME_PROFILES[this.theme];
    this.playTone(prof.scale[0], prof.scale[0], 0.2, prof.oscType, 0.14);
    this.playTone(prof.scale[2], prof.scale[2], 0.22, prof.oscType, 0.12, 0.09);
    this.playTone(prof.scale[4], prof.scale[4], 0.26, prof.oscType, 0.11, 0.18);
  }

  private isMuted(): boolean {
    return this.userMuted || this.adMuted || this.platformMuted;
  }

  private applyGain(): void {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted() ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  private startAmbientMusic(): void {
    if (this.musicTimer !== null) return;
    const prof = THEME_PROFILES[this.theme];

    this.musicTimer = window.setInterval(() => {
      if (
        !this.ctx ||
        !this.musicGain ||
        !this.musicEnabled ||
        this.ctx.state !== 'running' ||
        this.isMuted()
      ) {
        return;
      }

      const p = THEME_PROFILES[this.theme];
      const now = this.ctx.currentTime;
      const noteIdx = p.pattern[this.musicStep % p.pattern.length];
      const freq = p.scale[noteIdx] * (this.theme === 'jungle' ? 0.75 : 0.5);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = p.oscType;
      osc.frequency.setValueAtTime(freq, now);

      const peak = this.theme === 'synth' ? 0.055 : 0.09;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.noteDur);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + p.noteDur + 0.05);

      // Zen harmonic overtone bell
      if (this.theme === 'zen') {
        const bell = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq * 2.0, now);
        bellGain.gain.setValueAtTime(0.0001, now);
        bellGain.gain.linearRampToValueAtTime(0.04, now + 0.02);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
        bell.connect(bellGain);
        bellGain.connect(this.musicGain);
        bell.start(now);
        bell.stop(now + 1.35);
      }

      if (this.musicStep % 4 === 0) {
        const pad = this.ctx.createOscillator();
        const padGain = this.ctx.createGain();
        pad.type = p.chordPad ? 'triangle' : 'sine';
        pad.frequency.setValueAtTime(p.droneHz, now);
        padGain.gain.setValueAtTime(0.0001, now);
        padGain.gain.linearRampToValueAtTime(0.055, now + 0.45);
        padGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        pad.connect(padGain);
        padGain.connect(this.musicGain);
        pad.start(now);
        pad.stop(now + 2.5);
      }

      this.musicStep++;
    }, prof.intervalMs);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxFilter || this.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxFilter);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playWindWhoosh(duration: number, gainPeak: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxFilter || !this.noiseBuffer || this.isMuted()) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(1050, now + duration);
    bp.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxFilter);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playGrapple(isBoost: boolean): void {
    const p = THEME_PROFILES[this.theme];
    if (isBoost) {
      this.playTone(p.scale[0], p.scale[2], 0.12, p.oscType, 0.15);
      this.playTone(p.scale[4], p.scale[5], 0.14, 'sine', 0.1, 0.02);
    } else {
      this.playTone(p.scale[0] * 0.75, p.scale[1], 0.09, p.oscType, 0.13);
    }
  }

  playRelease(perfect: boolean, combo: number): void {
    const p = THEME_PROFILES[this.theme];
    if (perfect) {
      const idx = Math.min(p.scale.length - 3, Math.floor(combo / 2));
      const root = p.scale[idx];
      this.playTone(root, root * 1.01, 0.18, p.oscType, 0.14);
      this.playTone(root * 1.25, root * 1.26, 0.2, 'sine', 0.1, 0.03);
    } else {
      this.playTone(210, 145, 0.07, 'sine', 0.07);
    }
  }

  playShard(combo: number): void {
    const p = THEME_PROFILES[this.theme];
    const note = p.scale[combo % p.scale.length];
    this.playTone(note, note * 1.01, p.noteDur * 0.35, p.oscType, 0.12);
  }

  playDash(): void {
    const p = THEME_PROFILES[this.theme];
    this.playWindWhoosh(0.22, 0.22);
    this.playTone(p.droneHz * 1.4, p.scale[2], 0.15, p.oscType, 0.11);
  }

  playBoostRing(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[3], p.scale[5], 0.16, p.oscType, 0.14);
    this.playTone(p.scale[5], p.scale[6], 0.18, 'sine', 0.1, 0.04);
  }

  playBumper(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.droneHz * 1.25, p.scale[1], 0.13, p.oscType, 0.17);
  }

  playBreakBarrier(): void {
    this.playWindWhoosh(0.18, 0.19);
    this.playTone(140, 75, 0.18, 'triangle', 0.17);
  }

  playNearMiss(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[4], p.scale[5], 0.1, 'sine', 0.09);
  }

  playShieldBreak(): void {
    this.playTone(320, 140, 0.24, 'triangle', 0.17);
  }

  playPowerup(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[2], p.scale[3], 0.12, p.oscType, 0.13);
    this.playTone(p.scale[4], p.scale[5], 0.15, 'sine', 0.12, 0.06);
  }

  playGameOver(): void {
    this.playTone(174.61, 82.41, 0.38, 'triangle', 0.19);
    this.playTone(130.81, 65.41, 0.45, 'sine', 0.17, 0.06);
  }

  playUiClick(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[2], p.scale[3], 0.05, p.oscType, 0.08);
  }

  playOverdrive(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[0], p.scale[3], 0.18, p.oscType, 0.14);
    this.playTone(p.scale[2], p.scale[5], 0.22, 'sine', 0.13, 0.05);
    this.playTone(p.scale[4], p.scale[7], 0.26, 'sine', 0.12, 0.1);
  }

  playRecordBroken(): void {
    const p = THEME_PROFILES[this.theme];
    this.playTone(p.scale[3], p.scale[5], 0.15, p.oscType, 0.14);
    this.playTone(p.scale[5], p.scale[7], 0.22, 'sine', 0.14, 0.08);
  }
}
