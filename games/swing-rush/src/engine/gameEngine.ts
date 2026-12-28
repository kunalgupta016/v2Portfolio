import { SoundEngine } from '../audio/soundEngine';
import { crazyGames } from '../sdk/crazygames';
import { SaveManager } from '../state/saveManager';
import type {
  Anchor,
  BiomeId,
  FloatingText,
  GameMode,
  GamePhase,
  GhostSample,
  LevelDef,
  Particle,
  RunStats,
  Vec2,
} from '../types/game';
import { BIOMES, getLevelById } from './levels';
import { clamp, dist, dot, lerp, normalize, pointToSegmentDist } from './math';
import { WorldGenerator, type WorldEntities } from './worldGenerator';

const FIXED_DT = 1 / 120;
const GRAVITY = 1320;
const PLAYER_RADIUS = 14;
const ABYSS_Y = 440;
const CEILING_Y = -430;
const OVERDRIVE_DURATION = 6.0;
export const SHARD_REVIVE_COST = 25;

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  levelId: number;
  levelName: string;
  targetDistance: number;
  parTime: number;
  targetShards: number;
  elapsedTime: number;
  biomeName: string;
  score: number;
  distance: number;
  combo: number;
  speed: number;
  shards: number;
  dashCharge: number; // 0..1
  hasShield: boolean;
  shieldCount: number;
  overdriveTimer: number;
  overdriveMax: number;
  stats: RunStats;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  readonly saveManager: SaveManager;
  readonly sound: SoundEngine;
  private worldGen = new WorldGenerator();

  private entities: WorldEntities = {
    anchors: [],
    hazards: [],
    bumpers: [],
    trampolines: [],
    boostRings: [],
    pickups: [],
  };

  phase: GamePhase = 'menu';
  mode: GameMode = 'endless';
  currentLevel: LevelDef | null = null;
  private lastStarsEarned = 0;
  private lastStarTimeMet = false;
  private lastStarShardsMet = false;
  private rafId = 0;
  private lastTime = 0;
  private accumulator = 0;
  private worldTime = 0;
  private hitstopTimer = 0;

  // Player state
  private px = 0;
  private py = -60;
  private vx = 420;
  private vy = -120;
  private trail: Vec2[] = [];

  // Grapple state
  private inputHold = false;
  private attachedAnchor: Anchor | null = null;
  private ropeLength = 0;
  private candidateAnchor: Anchor | null = null;

  // Abilities & status
  private dashCharge = 1;
  private dashTimer = 0; // active dash invuln/smash window
  private invulnTimer = 0;
  private shieldCount = 0;
  private shardFrac = 0;
  private overdriveTimer = 0;
  private nextOverdriveCombo = 10;

  // Ghost & PB marker
  private runTime = 0;
  private ghostSampleAccum = 0;
  private currentGhost: GhostSample[] = [];
  private pbDistanceX = 0;
  private pbCrossed = false;

  // Scoring & combo
  private score = 0;
  private distance = 0;
  private combo = 1;
  private comboTimer = 0;
  private shardsThisRun = 0;
  private maxCombo = 1;
  private perfectReleases = 0;
  private nearMisses = 0;
  private topSpeed = 0;
  private shardReviveUsed = false;
  private adReviveUsed = false;
  private doubleShardsClaimed = false;

  // Camera
  private camX = 0;
  private camY = 0;
  private camZoom = 1;
  private shakeTrauma = 0;

  // FX
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // UI callback
  private onHudUpdate: (hud: HudSnapshot) => void;
  private hudEmitAccum = 0;
  private bgImage: HTMLImageElement | null = null;
  private bgPatternCanvas: HTMLCanvasElement | null = null;
  private isMobilePerf = false;

  constructor(
    canvas: HTMLCanvasElement,
    saveManager: SaveManager,
    sound: SoundEngine,
    onHudUpdate: (hud: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Could not initialize 2D context');
    this.ctx = context;
    this.saveManager = saveManager;
    this.sound = sound;
    this.onHudUpdate = onHudUpdate;

    this.resize();
    this.resetWorldForDemo();

    const img = new Image();
    img.onload = () => this.rebuildBgCache();
    img.src = './bg-jungle-mountain.jpg';
    this.bgImage = img;
  }

  private rebuildBgCache(): void {
    if (!this.bgImage || !this.bgImage.complete || this.bgImage.naturalWidth <= 0) return;
    const h = window.innerHeight;
    const scale = Math.max(h / this.bgImage.naturalHeight, 1);
    const drawW = Math.round(this.bgImage.naturalWidth * scale);
    const drawH = Math.round(this.bgImage.naturalHeight * scale);
    const off = document.createElement('canvas');
    off.width = drawW;
    off.height = drawH;
    const octx = off.getContext('2d');
    if (octx) {
      octx.globalAlpha = 0.28;
      octx.drawImage(this.bgImage, 0, 0, drawW, drawH);
      this.bgPatternCanvas = off;
    }
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.isMobilePerf = w < 768 || (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    const maxDpr = this.isMobilePerf ? 1.25 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.rebuildBgCache();
  }

  startLoop(): void {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const frameDt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
      this.lastTime = now;

      if (this.phase === 'playing' || this.phase === 'menu') {
        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= frameDt;
        } else {
          this.accumulator += frameDt;
          let steps = 0;
          while (this.accumulator >= FIXED_DT && steps < 4) {
            this.fixedUpdate(FIXED_DT);
            this.accumulator -= FIXED_DT;
            steps++;
          }
          if (steps >= 4) {
            this.accumulator = 0;
          }
        }
      }

      this.render();

      this.hudEmitAccum += frameDt;
      if (this.hudEmitAccum >= 0.05) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private getResponsiveZoomBase(): number {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Zoom out automatically on narrow/portrait mobile screens so both player and ahead anchors are visible
    const widthScale = clamp(w / 1000, 0.54, 1);
    const heightScale = clamp(h / 720, 0.72, 1.05);
    return Math.min(widthScale, heightScale);
  }

  private getLookAheadX(zoom: number): number {
    const w = window.innerWidth;
    // Keep player around ~28% from the left edge on any screen width
    const desiredScreenOffset = clamp(w * 0.2, 65, 240);
    return desiredScreenOffset / Math.max(0.4, zoom);
  }

  private resetWorldForDemo(level: LevelDef | null = null): void {
    this.worldGen.reset(this.entities, level);
    this.px = 0;
    this.py = -60;
    this.vx = 460;
    this.vy = -80;
    this.camZoom = this.getResponsiveZoomBase();
    this.camX = this.px + this.getLookAheadX(this.camZoom);
    this.camY = 0;
    this.trail = [];
    this.particles = [];
    this.floatingTexts = [];
    this.attachedAnchor = null;
    this.candidateAnchor = null;
  }

  startRun(mode: GameMode = this.mode, levelId = this.currentLevel?.id ?? 1): void {
    this.sound.unlock();
    this.mode = mode;
    this.currentLevel = mode === 'level' ? getLevelById(levelId) : null;
    this.resetWorldForDemo(this.currentLevel);
    this.phase = 'playing';
    this.score = 0;
    this.distance = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.shardsThisRun = 0;
    this.maxCombo = 1;
    this.perfectReleases = 0;
    this.nearMisses = 0;
    this.topSpeed = 0;
    this.lastStarsEarned = 0;
    this.lastStarTimeMet = false;
    this.lastStarShardsMet = false;
    this.shardReviveUsed = false;
    this.adReviveUsed = false;
    this.doubleShardsClaimed = false;
    this.dashCharge = 1;
    this.dashTimer = 0;
    this.invulnTimer = 0;
    const shieldLvl = this.saveManager.data.upgrades.shieldCap;
    const baseShields = shieldLvl > 0 ? 1 + Math.floor(shieldLvl / 10) : 0;
    this.shieldCount = baseShields + this.saveManager.getSkin().stats.startShields;
    this.shardFrac = 0;
    this.overdriveTimer = 0;
    this.nextOverdriveCombo = 10;
    this.runTime = 0;
    this.ghostSampleAccum = 0;
    this.currentGhost = [{ t: 0, x: Math.round(this.px), y: Math.round(this.py) }];
    const bestDist = this.saveManager.data.bestDistance;
    this.pbDistanceX = bestDist > 0 ? bestDist * 25 : 0;
    this.pbCrossed = false;
    this.inputHold = false;

    crazyGames.gameplayStart();
    this.emitHud();
  }

  pause(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.inputHold = false;
    this.attachedAnchor = null;
    crazyGames.gameplayStop();
    this.emitHud();
  }

  resume(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.lastTime = performance.now();
    crazyGames.gameplayStart();
    this.emitHud();
  }

  returnToMenu(): void {
    this.phase = 'menu';
    this.inputHold = false;
    this.attachedAnchor = null;
    crazyGames.gameplayStop();
    this.resetWorldForDemo();
    this.emitHud();
  }

  reviveWithShards(): boolean {
    if (this.phase !== 'gameover' || this.shardReviveUsed) return false;
    if (this.saveManager.data.shards < SHARD_REVIVE_COST) return false;
    this.saveManager.data.shards -= SHARD_REVIVE_COST;
    this.saveManager.save();
    this.shardReviveUsed = true;
    this.performRevive('SHARD REVIVE!');
    return true;
  }

  reviveWithAd(): void {
    if (this.phase !== 'gameover' || this.adReviveUsed) return;
    this.adReviveUsed = true;
    this.performRevive('AD REVIVE!');
  }

  private performRevive(label: string): void {
    this.phase = 'playing';
    this.py = -100;
    this.vx = Math.max(540, this.vx);
    this.vy = -260;
    this.invulnTimer = 2.2;
    this.dashCharge = 1;
    this.attachedAnchor = null;
    this.inputHold = false;
    this.spawnRing(this.px, this.py, '#06ffa5', 90);
    this.addFloatingText(this.px, this.py - 40, label, '#06ffa5', 1.3);
    this.sound.playPowerup();
    crazyGames.gameplayStart();
    this.emitHud();
  }

  claimDoubleShards(): void {
    if (this.doubleShardsClaimed || this.shardsThisRun <= 0) return;
    this.doubleShardsClaimed = true;
    this.saveManager.data.shards += this.shardsThisRun;
    this.shardsThisRun *= 2;
    this.saveManager.save();
    this.sound.playPowerup();
    this.emitHud();
  }

  setGrappleInput(held: boolean): void {
    if (this.phase !== 'playing') return;
    this.sound.unlock();
    if (held && !this.inputHold) {
      this.inputHold = true;
      this.tryAttach();
    } else if (!held && this.inputHold) {
      this.inputHold = false;
      this.releaseGrapple();
    }
  }

  triggerDash(): void {
    if (this.phase !== 'playing') return;
    if (this.dashCharge < 1) return;

    this.sound.unlock();
    this.dashCharge = 0;
    this.dashTimer = 0.28;
    this.invulnTimer = Math.max(this.invulnTimer, 0.28);

    // Release grapple if attached so dash feels snappy
    if (this.attachedAnchor) {
      this.attachedAnchor = null;
    }

    this.vx = Math.max(this.vx + 280, 960);
    this.vy = Math.min(this.vy, -320);

    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.35);
    this.sound.playDash();
    this.spawnRing(this.px, this.py, '#00f5ff', 70);
    this.spawnBurst(this.px, this.py, '#00f5ff', 18, 360);
    this.addFloatingText(this.px, this.py - 32, 'AIR DASH!', '#00f5ff', 1.1);
  }

  private getGrappleRange(): number {
    const upgradeBonus = this.saveManager.data.upgrades.grappleRange * 8;
    const distanceBonus = Math.min(180, Math.floor(this.distance * 0.25));
    return 370 + upgradeBonus + distanceBonus;
  }

  private getSwingMultiplier(): number {
    return this.saveManager.getSkin().stats.swingMult;
  }

  private getComboWindow(): number {
    return 4.2 + this.saveManager.getSkin().stats.comboBonus;
  }

  private getOverdriveDuration(): number {
    const upgBonus = this.saveManager.data.upgrades.overdriveBoost * 0.15;
    return OVERDRIVE_DURATION + upgBonus + this.saveManager.getSkin().stats.overdriveBonus;
  }

  private addScore(points: number): void {
    this.score += Math.round(points * this.saveManager.getSkin().stats.scoreMult);
  }

  private findBestAnchor(): Anchor | null {
    const range = this.getGrappleRange();
    let best: Anchor | null = null;
    let bestScore = -Infinity;

    for (const a of this.entities.anchors) {
      const d = dist(this.px, this.py, a.x, a.y);
      if (d < 28) continue;
      const dx = a.x - this.px;
      if (dx < -70) continue;

      // Normal radial range, OR extended vertical reach when player is low beneath an anchor
      const inNormalRange = d <= range;
      const inVerticalSave = a.y < this.py && Math.abs(dx) <= range * 0.92 && d <= range * 1.85;
      if (!inNormalRange && !inVerticalSave) continue;

      const forwardBias = dx * 1.4;
      const distPenalty = d * 0.65;
      const boostBonus = a.kind === 'boost' ? 60 : 0;
      const s = forwardBias - distPenalty + boostBonus;
      if (s > bestScore) {
        bestScore = s;
        best = a;
      }
    }
    return best;
  }

  private tryAttach(): void {
    const target = this.findBestAnchor();
    if (!target) return;

    this.attachedAnchor = target;
    this.ropeLength = Math.max(85, dist(this.px, this.py, target.x, target.y));
    target.pulse = 1;
    target.usedCount++;

    if (target.kind === 'boost') {
      const speed = Math.hypot(this.vx, this.vy);
      const boostDir = normalize(this.vx, this.vy);
      const newSpeed = Math.max(speed + 140, 620);
      this.vx = boostDir.x * newSpeed;
      this.vy = boostDir.y * newSpeed;
      this.spawnRing(target.x, target.y, '#ffbe0b', 55);
      this.addFloatingText(target.x, target.y - 30, 'BOOST NODE!', '#ffbe0b', 1.0);
    }

    this.sound.playGrapple(target.kind === 'boost');
    this.spawnBurst(target.x, target.y, target.kind === 'boost' ? '#ffbe0b' : '#00f5ff', 8, 180);
  }

  private releaseGrapple(): void {
    if (!this.attachedAnchor) return;
    const wasBoost = this.attachedAnchor.kind === 'boost';
    this.attachedAnchor = null;

    const speed = Math.hypot(this.vx, this.vy);
    const angleDeg = (Math.atan2(this.vy, this.vx) * 180) / Math.PI;

    // Optimal upward-forward slingshot window
    const isPerfect = this.vx > 240 && angleDeg >= -62 && angleDeg <= -10;
    if (isPerfect) {
      const torqueLvl = this.saveManager.data.upgrades.swingTorque;
      const mult = (1.14 + torqueLvl * 0.005 + (wasBoost ? 0.08 : 0)) * (this.getSwingMultiplier() > 1 ? 1.05 : 1);
      this.vx *= mult;
      this.vy *= mult;

      this.combo = Math.min(25, this.combo + 1);
      this.comboTimer = this.getComboWindow();
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.perfectReleases++;
      this.addScore(100 * this.combo);
      this.checkOverdriveTrigger();

      this.hitstopTimer = 0.022;
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.22);
      this.spawnRing(this.px, this.py, '#ffbe0b', 64);
      this.addFloatingText(
        this.px,
        this.py - 36,
        `PERFECT x${this.combo}!`,
        '#ffbe0b',
        1.15
      );
      this.sound.playRelease(true, this.combo);
    } else if (speed > 180) {
      this.sound.playRelease(false, this.combo);
    }
  }

  private fixedUpdate(dt: number): void {
    this.worldTime += dt;

    // Menu background autopilot demo
    if (this.phase === 'menu') {
      this.px += 380 * dt;
      this.py = Math.sin(this.worldTime * 1.6) * 90 - 40;
      this.worldGen.ensureGenerated(this.entities, this.px);
      this.updateEntities(dt);
      this.camZoom = this.getResponsiveZoomBase();
      this.camX = this.px + this.getLookAheadX(this.camZoom);
      this.camY = 0;
      this.updateTrail();
      this.updateParticles(dt);
      return;
    }

    // Timers
    this.runTime += dt;
    this.ghostSampleAccum += dt;
    if (this.ghostSampleAccum >= 0.12 && this.currentGhost.length < 2500) {
      this.ghostSampleAccum = 0;
      this.currentGhost.push({
        t: Math.round(this.runTime * 100) / 100,
        x: Math.round(this.px),
        y: Math.round(this.py),
      });
    }

    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.overdriveTimer > 0) {
      this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
      this.comboTimer = Math.max(this.comboTimer, 2.5);
    } else if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.nextOverdriveCombo = 10;
      }
    }

    const dashSkinMult = this.saveManager.getSkin().stats.dashMult;
    const rechargeRate = (1 / 4.5) * (1 + this.saveManager.data.upgrades.dashRecharge * 0.06) * dashSkinMult;
    this.dashCharge = Math.min(1, this.dashCharge + rechargeRate * dt);

    // Update moving anchors & rotating lasers
    this.updateEntities(dt);

    // If holding input and not yet attached, auto-latch as soon as an anchor enters range!
    if (this.inputHold && !this.attachedAnchor) {
      this.tryAttach();
    }

    // Gravity
    this.vy += GRAVITY * dt;

    // Gentle ceiling repulsion field so player never flies lost off-screen
    if (this.py < CEILING_Y + 70) {
      const depth = (CEILING_Y + 70) - this.py;
      this.vy += depth * 22 * dt;
    }

    // Pendulum constraint
    if (this.attachedAnchor) {
      const ax = this.attachedAnchor.x;
      const ay = this.attachedAnchor.y;

      // Reel in long ropes faster so deep saves pull the player up out of the abyss
      if (this.ropeLength > 230) {
        const reelSpeed = this.ropeLength > 340 ? 290 : 110;
        this.ropeLength = Math.max(230, this.ropeLength - reelSpeed * dt);
      }

      const dx = this.px - ax;
      const dy = this.py - ay;
      const d = Math.hypot(dx, dy);

      if (d > 1e-4 && d >= this.ropeLength) {
        const nx = dx / d;
        const ny = dy / d;

        // Snap position onto circle
        this.px = ax + nx * this.ropeLength;
        this.py = ay + ny * this.ropeLength;

        // Remove outward radial velocity
        const radialVel = dot(this.vx, this.vy, nx, ny);
        if (radialVel > 0) {
          this.vx -= radialVel * nx;
          this.vy -= radialVel * ny;
        }

        // Tangential swing drive (forward-right around anchor)
        const tx = -ny;
        const ty = nx;
        const overdriveMult = this.overdriveTimer > 0 ? 1.25 : 1;
        // Extra assist when speed is low so player doesn't get stuck swinging in place
        const stallAssist = Math.hypot(this.vx, this.vy) < 340 ? 1.45 : 1;
        const torqueBoost =
          (260 + this.saveManager.data.upgrades.swingTorque * 14) *
          overdriveMult *
          stallAssist *
          this.getSwingMultiplier();
        // Ensure tangent points forward when swinging under the anchor
        const sign = tx >= 0 ? 1 : -1;
        this.vx += tx * sign * torqueBoost * dt;
        this.vy += ty * sign * torqueBoost * dt;
      }
    }

    // Subtle air drag only at extreme speeds so game stays controllable
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 1750) {
      const drag = 1 - 0.8 * dt;
      this.vx *= drag;
      this.vy *= drag;
    }
    this.topSpeed = Math.max(this.topSpeed, speed);

    // Integrate position
    this.px += this.vx * dt;
    this.py += this.vy * dt;

    // Distance & score progression
    const prevDist = this.distance;
    this.distance = Math.max(this.distance, Math.floor(this.px / 25));
    if (this.distance > prevDist) {
      this.addScore((this.distance - prevDist) * this.combo);
    }

    // Check Personal Best Distance Gate (Endless) or Finish Gate (Level)
    if (this.mode === 'level' && this.currentLevel) {
      const finishX = this.currentLevel.targetDistance * 25;
      if (this.px >= finishX) {
        this.triggerLevelClear();
        return;
      }
    } else if (this.pbDistanceX > 0 && !this.pbCrossed && this.px >= this.pbDistanceX) {
      this.pbCrossed = true;
      this.sound.playRecordBroken();
      this.spawnRing(this.px, this.py, '#d4ff00', 100);
      this.addFloatingText(this.px, this.py - 46, '★ NEW BEST DISTANCE! ★', '#d4ff00', 1.25);
    }

    // World generation & pruning
    this.worldGen.ensureGenerated(this.entities, this.px);

    // Candidate anchor for reticle
    this.candidateAnchor = this.attachedAnchor ? null : this.findBestAnchor();

    // Collisions
    this.handleCollisions(dt);

    // Abyss check
    if (this.py > ABYSS_Y) {
      if (this.shieldCount > 0) {
        this.consumeShield();
        this.py = ABYSS_Y - 12;
        this.vy = -780;
        this.vx = Math.max(this.vx, 480);
        this.addFloatingText(this.px, this.py - 30, 'AEGIS SAVE!', '#06ffa5', 1.2);
      } else {
        this.triggerGameOver();
        return;
      }
    }

    // Camera follow with responsive mobile zoom & safe look-ahead
    const baseZoom = this.getResponsiveZoomBase();
    const speedZoom = clamp(1.02 - (speed - 500) * 0.00018, 0.78, 1.02);
    const targetZoom = baseZoom * speedZoom;
    const targetCamX = this.px + this.getLookAheadX(targetZoom) + clamp(this.vx * 0.06, 0, 70);
    const targetCamY = clamp(this.py * 0.35, -120, 120);

    this.camX = lerp(this.camX, targetCamX, 1 - Math.exp(-8 * dt));
    this.camY = lerp(this.camY, targetCamY, 1 - Math.exp(-6 * dt));
    this.camZoom = lerp(this.camZoom, targetZoom, 1 - Math.exp(-4 * dt));
    this.shakeTrauma = Math.max(0, this.shakeTrauma - 2.2 * dt);

    this.updateTrail();
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
  }

  private updateEntities(dt: number): void {
    for (const a of this.entities.anchors) {
      if (a.kind === 'moving') {
        a.y = a.baseY + Math.sin(this.worldTime * a.freq + a.phase) * a.amp;
      }
      if (a.pulse > 0) {
        a.pulse = Math.max(0, a.pulse - 3.5 * dt);
      }
    }

    for (const h of this.entities.hazards) {
      if (h.kind === 'laser' && h.rotSpeed !== 0) {
        const cx = (h.x + h.x2) * 0.5;
        const cy = (h.y + h.y2) * 0.5;
        const halfLen = dist(h.x, h.y, h.x2, h.y2) * 0.5;
        h.angle += h.rotSpeed * dt;
        h.x = cx - Math.cos(h.angle) * halfLen;
        h.y = cy - Math.sin(h.angle) * halfLen;
        h.x2 = cx + Math.cos(h.angle) * halfLen;
        h.y2 = cy + Math.sin(h.angle) * halfLen;
      }
    }

    for (const b of this.entities.bumpers) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - 4 * dt);
    }

    for (const t of this.entities.trampolines) {
      if (t.bounceFlash > 0) t.bounceFlash = Math.max(0, t.bounceFlash - 4.5 * dt);
    }
  }

  private checkOverdriveTrigger(): void {
    if (this.combo >= this.nextOverdriveCombo) {
      this.overdriveTimer = this.getOverdriveDuration();
      this.nextOverdriveCombo += 5;
      this.hitstopTimer = 0.035;
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.45);
      this.sound.playOverdrive();
      this.spawnRing(this.px, this.py, '#d4ff00', 110);
      this.spawnBurst(this.px, this.py, '#d4ff00', 26, 440);
      this.addFloatingText(this.px, this.py - 44, '⚡ OVERDRIVE! ⚡', '#d4ff00', 1.35);
    }
  }

  private handleCollisions(dt: number): void {
    const overdrive = this.overdriveTimer > 0;
    const skinMagnet = this.saveManager.getSkin().stats.magnetBonus;
    const magnetRange = (65 + this.saveManager.data.upgrades.magnetCore * 12 + skinMagnet) * (overdrive ? 2.0 : 1);
    const speed = Math.hypot(this.vx, this.vy);

    // Pickups
    for (const p of this.entities.pickups) {
      if (p.collected) continue;
      p.bobPhase += 3.5 * dt;
      const d = dist(this.px, this.py, p.x, p.y);

      if (d < magnetRange) {
        const pull = normalize(this.px - p.x, this.py - p.y);
        const pullSpeed = 480 + (magnetRange - d) * 4;
        p.x += pull.x * pullSpeed * dt;
        p.y += pull.y * pullSpeed * dt;
      }

      if (d < PLAYER_RADIUS + p.radius + 6) {
        p.collected = true;
        if (p.kind === 'shard') {
          const greedMult = 1 + this.saveManager.data.upgrades.shardGreed * 0.1;
          const odMult = overdrive ? 2 : 1;
          this.shardFrac += greedMult * odMult;
          const gained = Math.floor(this.shardFrac);
          this.shardFrac -= gained;
          this.shardsThisRun += Math.max(1, gained);
          this.addScore(25 * odMult * this.combo);
          this.sound.playShard(this.combo);
          this.spawnBurst(p.x, p.y, overdrive ? '#d4ff00' : '#00f5ff', 6, 150);
        } else if (p.kind === 'dash') {
          this.dashCharge = 1;
          this.sound.playPowerup();
          this.spawnRing(p.x, p.y, '#00f5ff', 48);
          this.addFloatingText(p.x, p.y - 24, 'DASH CHARGED!', '#00f5ff', 1.0);
        } else if (p.kind === 'shield') {
          this.shieldCount += 1;
          this.sound.playPowerup();
          this.spawnRing(p.x, p.y, '#06ffa5', 48);
          this.addFloatingText(p.x, p.y - 24, `AEGIS SHIELD (x${this.shieldCount})`, '#06ffa5', 1.0);
        }
      }
    }

    // Boost rings
    for (const r of this.entities.boostRings) {
      if (r.triggered) continue;
      if (dist(this.px, this.py, r.x, r.y) < r.radius + PLAYER_RADIUS) {
        r.triggered = true;
        const dir = normalize(this.vx, this.vy);
        const newSpd = Math.max(speed + 320, 950);
        this.vx = dir.x * newSpd;
        this.vy = dir.y * newSpd;
        this.dashCharge = Math.min(1, this.dashCharge + 0.45);
        this.combo = Math.min(25, this.combo + 1);
        this.comboTimer = this.getComboWindow();
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.addScore(120 * this.combo);
        this.checkOverdriveTrigger();
        this.sound.playBoostRing();
        this.spawnRing(r.x, r.y, '#06ffa5', 75);
        this.addFloatingText(r.x, r.y - 30, `RING BOOST x${this.combo}`, '#06ffa5', 1.1);
      }
    }

    // Bumpers
    for (const b of this.entities.bumpers) {
      const d = dist(this.px, this.py, b.x, b.y);
      const minD = b.radius + PLAYER_RADIUS;
      if (d < minD && d > 1e-4) {
        const nx = (this.px - b.x) / d;
        const ny = (this.py - b.y) / d;
        this.px = b.x + nx * minD;
        this.py = b.y + ny * minD;

        const vDotN = dot(this.vx, this.vy, nx, ny);
        if (vDotN < 0) {
          this.vx -= 2.15 * vDotN * nx;
          this.vy -= 2.15 * vDotN * ny;
        }
        // Always give a helpful upward/forward kick
        this.vy = Math.min(this.vy, -360);
        this.vx = Math.max(this.vx, 420);
        b.hitFlash = 1;
        this.addScore(80 * this.combo);
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
        this.sound.playBumper();
        this.spawnRing(b.x, b.y, '#ff4d8d', 52);
        this.addFloatingText(b.x, b.y - 26, 'BOUNCE!', '#ff4d8d', 0.95);
      }
    }

    // Kinetic Trampolines (catapult stalled/low players back up & forward!)
    for (const tr of this.entities.trampolines) {
      const halfW = tr.width * 0.5 + PLAYER_RADIUS;
      if (
        Math.abs(this.px - tr.x) <= halfW &&
        this.py >= tr.y - PLAYER_RADIUS - 6 &&
        this.py <= tr.y + 18 &&
        this.vy > -120
      ) {
        this.attachedAnchor = null;
        this.py = tr.y - PLAYER_RADIUS - 6;
        this.vy = -880;
        this.vx = Math.max(this.vx + 220, 680);
        tr.bounceFlash = 1;
        this.addScore(60 * this.combo);
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.28);
        this.sound.playBoostRing();
        this.spawnRing(tr.x, tr.y, '#d4ff00', 68);
        this.spawnBurst(tr.x, tr.y, '#d4ff00', 14, 280);
        this.addFloatingText(tr.x, tr.y - 32, 'TRAMPOLINE!', '#d4ff00', 1.05);
      }
    }

    // Hazards
    for (const h of this.entities.hazards) {
      if (!h.active || h.broken) continue;

      let d = Infinity;
      if (h.kind === 'orb') {
        d = dist(this.px, this.py, h.x, h.y);
      } else {
        d = pointToSegmentDist(this.px, this.py, h.x, h.y, h.x2, h.y2);
      }

      const hitDist = PLAYER_RADIUS + h.radius - 2;

      if (d < hitDist) {
        // Overdrive shatters ANY hazard on contact!
        if (overdrive) {
          h.broken = true;
          this.hitstopTimer = 0.025;
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.4);
          this.addScore(250 * this.combo);
          this.sound.playBreakBarrier();
          this.spawnBurst(this.px, this.py, '#d4ff00', 22, 420);
          this.addFloatingText(this.px, this.py - 36, `OVERDRIVE SMASH +${250 * this.combo}`, '#d4ff00', 1.15);
          continue;
        }

        // Breakable crystal barriers shatter if dashing or moving very fast!
        if (h.kind === 'barrier' && (this.dashTimer > 0 || speed > 980)) {
          h.broken = true;
          this.hitstopTimer = 0.03;
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.45);
          this.addScore(200 * this.combo);
          this.sound.playBreakBarrier();
          this.spawnBurst((h.x + h.x2) * 0.5, (h.y + h.y2) * 0.5, '#00f5ff', 22, 420);
          this.addFloatingText(this.px, this.py - 36, `SHATTER +${200 * this.combo}`, '#00f5ff', 1.2);
          continue;
        }

        if (this.invulnTimer > 0) continue;

        if (this.shieldCount > 0) {
          this.consumeShield();
          h.broken = true;
          continue;
        }

        this.triggerGameOver();
        return;
      } else if (!h.nearMissed && d < hitDist + 48) {
        h.nearMissed = true;
        this.nearMisses++;
        this.combo = Math.min(25, this.combo + 1);
        this.comboTimer = this.getComboWindow();
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.addScore(150 * this.combo);
        this.sound.playNearMiss();
        this.addFloatingText(this.px, this.py - 30, `NEAR MISS x${this.combo}!`, '#ff4d8d', 1.0);
        this.checkOverdriveTrigger();
      }
    }
  }

  private consumeShield(): void {
    this.shieldCount = Math.max(0, this.shieldCount - 1);
    this.invulnTimer = 1.25;
    this.hitstopTimer = 0.04;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.5);
    this.sound.playShieldBreak();
    this.spawnRing(this.px, this.py, '#06ffa5', 85);
    this.spawnBurst(this.px, this.py, '#06ffa5', 20, 320);
    this.addFloatingText(this.px, this.py - 36, 'SHIELD SAVED!', '#06ffa5', 1.2);
  }

  private triggerLevelClear(): void {
    if (!this.currentLevel) return;
    this.phase = 'levelclear';
    this.inputHold = false;
    this.attachedAnchor = null;
    this.shakeTrauma = 0.45;
    this.sound.playOverdrive();
    this.spawnRing(this.px, this.py, '#d4ff00', 130);

    crazyGames.gameplayStop();
    crazyGames.happytime();

    const lvl = this.currentLevel;
    this.lastStarTimeMet = this.runTime <= lvl.parTime;
    this.lastStarShardsMet = this.shardsThisRun >= lvl.targetShards;
    this.lastStarsEarned = 1 + (this.lastStarTimeMet ? 1 : 0) + (this.lastStarShardsMet ? 1 : 0);

    const save = this.saveManager.data;
    const prevStars = save.levelStars[lvl.id] ?? 0;
    if (this.lastStarsEarned > prevStars) {
      save.levelStars[lvl.id] = this.lastStarsEarned;
    }
    if (lvl.id >= save.unlockedLevel && lvl.id < 12) {
      save.unlockedLevel = lvl.id + 1;
    }

    const starBonus = this.lastStarsEarned * 10;
    this.shardsThisRun += starBonus;
    save.shards += this.shardsThisRun;
    save.totalRuns += 1;
    save.tutorialSeen = true;
    this.saveManager.save();

    this.emitHud();
  }

  private triggerGameOver(): void {
    this.phase = 'gameover';
    this.inputHold = false;
    this.attachedAnchor = null;
    this.shakeTrauma = 0.85;
    this.sound.playGameOver();
    this.spawnBurst(this.px, this.py, '#ff4d8d', 36, 480);
    this.spawnRing(this.px, this.py, '#ff4d8d', 110);

    crazyGames.gameplayStop();

    const save = this.saveManager.data;
    const isNewBest = this.mode === 'endless' && this.score > save.highScore;
    if (this.mode === 'endless') {
      if (isNewBest) {
        save.highScore = this.score;
        crazyGames.happytime();
      }
      if ((isNewBest || this.distance > save.bestDistance || save.bestGhost.length === 0) && this.currentGhost.length > 5) {
        save.bestGhost = this.currentGhost;
      }
      save.bestDistance = Math.max(save.bestDistance, this.distance);
      save.bestCombo = Math.max(save.bestCombo, this.maxCombo);
    }
    save.shards += this.shardsThisRun;
    save.totalRuns += 1;
    save.tutorialSeen = true;
    this.saveManager.save();

    this.emitHud();
  }

  private updateTrail(): void {
    this.trail.push({ x: this.px, y: this.py });
    const maxTrail = this.isMobilePerf ? 14 : 24;
    if (this.trail.length > maxTrail) {
      this.trail.shift();
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number, maxSpeed: number): void {
    const maxParticles = this.isMobilePerf ? 55 : 120;
    const actualCount = this.isMobilePerf ? Math.ceil(count * 0.6) : count;
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= maxParticles) break;
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * maxSpeed;
      const life = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life,
        maxLife: life,
        size: 2.5 + Math.random() * 3.5,
        color,
        alpha: 1,
        glow: true,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, maxRadius: number): void {
    this.particles.push({
      x,
      y,
      vx: maxRadius,
      vy: 0,
      life: 0.32,
      maxLife: 0.32,
      size: 10,
      color,
      alpha: 1,
      ring: true,
    });
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -65,
      text,
      color,
      life: 0.9,
      maxLife: 0.9,
      scale,
    });
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (!p.ring) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - 2.5 * dt;
        p.vy *= 1 - 2.5 * dt;
      }
      p.alpha = p.life / p.maxLife;
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life -= dt;
      f.y += f.vy * dt;
      if (f.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private getActiveBiomeId(): BiomeId {
    if (this.mode === 'level' && this.currentLevel) {
      return this.currentLevel.biome;
    }
    const order: BiomeId[] = ['obsidian', 'solar', 'cryo', 'void'];
    const idx = Math.floor(this.distance / 400) % order.length;
    return order[idx];
  }

  private emitHud(): void {
    const speed = Math.round(Math.hypot(this.vx, this.vy));
    const biome = BIOMES[this.getActiveBiomeId()];
    this.onHudUpdate({
      phase: this.phase,
      mode: this.mode,
      levelId: this.currentLevel?.id ?? 0,
      levelName: this.currentLevel?.name ?? 'Endless Overdrive',
      targetDistance: this.currentLevel?.targetDistance ?? 0,
      parTime: this.currentLevel?.parTime ?? 0,
      targetShards: this.currentLevel?.targetShards ?? 0,
      elapsedTime: this.runTime,
      biomeName: biome.name,
      score: this.score,
      distance: this.distance,
      combo: this.combo,
      speed,
      shards: this.shardsThisRun,
      dashCharge: this.dashCharge,
      hasShield: this.shieldCount > 0,
      shieldCount: this.shieldCount,
      overdriveTimer: this.overdriveTimer,
      overdriveMax: this.getOverdriveDuration(),
      stats: {
        mode: this.mode,
        levelId: this.currentLevel?.id ?? 0,
        score: this.score,
        distance: this.distance,
        elapsedTime: this.runTime,
        shardsCollected: this.shardsThisRun,
        maxCombo: this.maxCombo,
        perfectReleases: this.perfectReleases,
        nearMisses: this.nearMisses,
        topSpeed: Math.round(this.topSpeed),
        starsEarned: this.lastStarsEarned,
        starTimeMet: this.lastStarTimeMet,
        starShardsMet: this.lastStarShardsMet,
        isNewBest: this.mode === 'endless' && this.score >= this.saveManager.data.highScore && this.score > 0,
        shardReviveUsed: this.shardReviveUsed,
        adReviveUsed: this.adReviveUsed,
        doubleShardsClaimed: this.doubleShardsClaimed,
      },
    });
  }

  private render(): void {
    const ctx = this.ctx;
    const w = window.innerWidth;
    const h = window.innerHeight;

    const biome = BIOMES[this.getActiveBiomeId()];

    // Biome gradient background (low-contrast so gameplay pops)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, biome.top);
    bgGrad.addColorStop(0.55, biome.mid);
    bgGrad.addColorStop(1, biome.bottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Muted pre-scaled parallax Mountain & Jungle backdrop
    if (this.bgPatternCanvas) {
      const bg = this.bgPatternCanvas;
      const offsetX = -((this.camX * 0.12) % bg.width);
      ctx.drawImage(bg, offsetX, h - bg.height);
      if (offsetX + bg.width < w) {
        ctx.drawImage(bg, offsetX + bg.width, h - bg.height);
      }
    }

    // Subtle parallax grid
    this.renderParallaxGrid(ctx, w, h, biome.grid);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(this.camZoom, this.camZoom);

    // Camera shake
    let shakeX = 0;
    let shakeY = 0;
    if (this.saveManager.data.settings.screenShake && this.shakeTrauma > 0) {
      const mag = this.shakeTrauma * this.shakeTrauma * 18;
      shakeX = (Math.random() * 2 - 1) * mag;
      shakeY = (Math.random() * 2 - 1) * mag;
    }
    ctx.translate(-this.camX + shakeX, -this.camY + shakeY);

    // Abyss & ceiling fields
    this.renderBoundaries(ctx);

    // Personal Best Distance Marker & Ghost Runner (Endless) or Finish Gate (Level)
    if (this.phase === 'playing') {
      if (this.mode === 'level' && this.currentLevel) {
        this.renderFinishGate(ctx, this.currentLevel.targetDistance * 25);
      } else {
        this.renderPersonalBestMarker(ctx);
        this.renderGhostRunner(ctx);
      }
    }

    // Boost Rings
    for (const r of this.entities.boostRings) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);
      ctx.strokeStyle = r.triggered ? 'rgba(6,255,165,0.25)' : '#06ffa5';
      ctx.lineWidth = r.triggered ? 2 : 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, r.radius, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Bumpers
    for (const b of this.entities.bumpers) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius + b.hitFlash * 8, 0, Math.PI * 2);
      ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : 'rgba(255, 77, 141, 0.25)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff4d8d';
      ctx.stroke();
      ctx.restore();
    }

    // Kinetic Trampolines
    for (const tr of this.entities.trampolines) {
      const halfW = tr.width * 0.5;
      const dip = tr.bounceFlash * 8;
      ctx.save();
      // Glowing base pad
      ctx.fillStyle = tr.bounceFlash > 0 ? 'rgba(212, 255, 0, 0.45)' : 'rgba(212, 255, 0, 0.16)';
      ctx.fillRect(tr.x - halfW, tr.y + dip, tr.width, 10);

      // Top spring bar
      ctx.strokeStyle = tr.bounceFlash > 0 ? '#ffffff' : '#d4ff00';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tr.x - halfW, tr.y + dip);
      ctx.lineTo(tr.x + halfW, tr.y + dip);
      ctx.stroke();

      // Upward chevron indicator
      ctx.fillStyle = '#d4ff00';
      ctx.font = '900 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲ ▲ ▲', tr.x, tr.y - 8 + dip);
      ctx.restore();
    }

    // Pickups
    for (const p of this.entities.pickups) {
      if (p.collected) continue;
      const by = p.y + Math.sin(p.bobPhase) * 5;
      ctx.save();
      ctx.translate(p.x, by);
      if (p.kind === 'shard') {
        ctx.rotate(this.worldTime * 2.5 + p.id);
        ctx.fillStyle = '#00f5ff';
        ctx.beginPath();
        ctx.moveTo(0, -p.radius);
        ctx.lineTo(p.radius * 0.75, 0);
        ctx.lineTo(0, p.radius);
        ctx.lineTo(-p.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        const col = p.kind === 'dash' ? '#00f5ff' : '#06ffa5';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.fillStyle = `${col}33`;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.kind === 'dash' ? '⚡' : '🛡', 0, 1);
      }
      ctx.restore();
    }

    // Hazards
    for (const hObj of this.entities.hazards) {
      if (!hObj.active || hObj.broken) continue;
      ctx.save();
      if (hObj.kind === 'laser') {
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 42, 85, 0.35)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(hObj.x, hObj.y);
        ctx.lineTo(hObj.x2, hObj.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ff2a55';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(hObj.x, hObj.y);
        ctx.lineTo(hObj.x2, hObj.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hObj.x, hObj.y);
        ctx.lineTo(hObj.x2, hObj.y2);
        ctx.stroke();
      } else if (hObj.kind === 'orb') {
        ctx.fillStyle = 'rgba(255, 42, 85, 0.28)';
        ctx.beginPath();
        ctx.arc(hObj.x, hObj.y, hObj.radius + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff2a55';
        ctx.beginPath();
        ctx.arc(hObj.x, hObj.y, hObj.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (hObj.kind === 'barrier') {
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.35)';
        ctx.lineWidth = 20;
        ctx.beginPath();
        ctx.moveTo(hObj.x, hObj.y);
        ctx.lineTo(hObj.x2, hObj.y2);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(hObj.x, hObj.y);
        ctx.lineTo(hObj.x2, hObj.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Anchors
    for (const a of this.entities.anchors) {
      const col = a.kind === 'boost' ? '#ffbe0b' : a.kind === 'moving' ? '#c77dff' : '#e2e8f0';
      const isCandidate = this.candidateAnchor?.id === a.id;
      const isAttached = this.attachedAnchor?.id === a.id;

      ctx.save();
      if (isCandidate || isAttached) {
        ctx.strokeStyle = isAttached ? '#ffbe0b' : 'rgba(0, 245, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius + 10 + Math.sin(this.worldTime * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = `${col}33`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius + 5 + a.pulse * 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090d1a';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Predictive targeting guide line
    if (
      this.phase === 'playing' &&
      this.saveManager.data.settings.showGuide &&
      this.candidateAnchor &&
      !this.attachedAnchor
    ) {
      ctx.save();
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = 'rgba(212, 255, 0, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.lineTo(this.candidateAnchor.x, this.candidateAnchor.y);
      ctx.stroke();
      ctx.restore();
    }

    // Active grapple tether
    if (this.attachedAnchor) {
      const skin = this.saveManager.getSkin();
      ctx.save();
      ctx.strokeStyle = this.attachedAnchor.kind === 'boost' ? '#ffbe0b' : skin.primary;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.lineTo(this.attachedAnchor.x, this.attachedAnchor.y);
      ctx.stroke();
      ctx.restore();
    }

    // Player trail & orb
    this.renderPlayer(ctx);

    // Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.alpha, 0, 1);
      if (p.ring) {
        const progress = 1 - p.life / p.maxLife;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3 * p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12 + p.vx * progress, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating texts
    for (const f of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = `800 ${Math.round(16 * f.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore();

    // Overdrive screen-edge aura & speed lines
    if (this.phase === 'playing' && this.overdriveTimer > 0) {
      this.renderOverdriveOverlay(ctx, w, h);
    }
  }

  private renderPersonalBestMarker(ctx: CanvasRenderingContext2D): void {
    if (this.pbDistanceX <= 0) return;
    if (Math.abs(this.pbDistanceX - this.camX) > 1200) return;

    ctx.save();
    ctx.strokeStyle = this.pbCrossed ? 'rgba(212, 255, 0, 0.7)' : 'rgba(255, 190, 11, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(this.pbDistanceX, CEILING_Y);
    ctx.lineTo(this.pbDistanceX, ABYSS_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = this.pbCrossed ? '#d4ff00' : '#ffbe0b';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const labelY = Math.max(CEILING_Y + 26, this.camY - 220);
    ctx.fillText(`PB ${this.saveManager.data.bestDistance}m`, this.pbDistanceX, labelY);
    ctx.restore();
  }

  private renderGhostRunner(ctx: CanvasRenderingContext2D): void {
    const ghost = this.saveManager.data.bestGhost;
    if (!ghost || ghost.length < 2) return;

    const last = ghost[ghost.length - 1];
    if (this.runTime > last.t) return;

    // Find segment containing runTime
    let idx = 0;
    while (idx < ghost.length - 2 && ghost[idx + 1].t < this.runTime) {
      idx++;
    }
    const a = ghost[idx];
    const b = ghost[idx + 1];
    const span = Math.max(0.001, b.t - a.t);
    const t = clamp((this.runTime - a.t) / span, 0, 1);
    const gx = lerp(a.x, b.x, t);
    const gy = lerp(a.y, b.y, t);

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = '#38f8ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(gx, gy, PLAYER_RADIUS + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(56, 248, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(gx, gy, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38f8ff';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PB GHOST', gx, gy - PLAYER_RADIUS - 8);
    ctx.restore();
  }

  private renderOverdriveOverlay(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.worldTime * 14);
    ctx.save();
    ctx.strokeStyle = `rgba(212, 255, 0, ${0.28 + pulse * 0.25})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, w, h);

    // Subtle horizontal speed lines
    ctx.strokeStyle = 'rgba(212, 255, 0, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const y = ((i * 137 + this.worldTime * 90) % h);
      const x = w - (((this.worldTime * 1600 + i * 240) % (w + 300)));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 140, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderFinishGate(ctx: CanvasRenderingContext2D, finishX: number): void {
    if (Math.abs(finishX - this.camX) > 1400) return;
    ctx.save();
    const grad = ctx.createLinearGradient(finishX - 30, 0, finishX + 30, 0);
    grad.addColorStop(0, 'rgba(212, 255, 0, 0)');
    grad.addColorStop(0.5, 'rgba(212, 255, 0, 0.26)');
    grad.addColorStop(1, 'rgba(212, 255, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(finishX - 30, CEILING_Y, 60, ABYSS_Y - CEILING_Y);

    ctx.strokeStyle = '#d4ff00';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(finishX, CEILING_Y);
    ctx.lineTo(finishX, ABYSS_Y);
    ctx.stroke();

    ctx.fillStyle = '#d4ff00';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const labelY = Math.max(CEILING_Y + 30, this.camY - 210);
    ctx.fillText('FINISH GATE', finishX, labelY);
    ctx.restore();
  }

  private renderParallaxGrid(ctx: CanvasRenderingContext2D, w: number, h: number, gridColor: string): void {
    const gridSize = 80;
    const offsetX = -(this.camX * 0.25) % gridSize;
    const offsetY = -(this.camY * 0.25) % gridSize;

    ctx.save();
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetX; x < w; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = offsetY; y < h; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private renderBoundaries(ctx: CanvasRenderingContext2D): void {
    const left = this.camX - 1200;
    const right = this.camX + 1200;

    // Abyss hazard floor
    const abyssGrad = ctx.createLinearGradient(0, ABYSS_Y - 60, 0, ABYSS_Y + 140);
    abyssGrad.addColorStop(0, 'rgba(255, 42, 85, 0)');
    abyssGrad.addColorStop(0.5, 'rgba(255, 42, 85, 0.22)');
    abyssGrad.addColorStop(1, 'rgba(255, 42, 85, 0.65)');
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(left, ABYSS_Y - 60, right - left, 200);

    ctx.strokeStyle = '#ff2a55';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(left, ABYSS_Y);
    ctx.lineTo(right, ABYSS_Y);
    ctx.stroke();

    // Ceiling soft field
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(left, CEILING_Y);
    ctx.lineTo(right, CEILING_Y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private renderPlayer(ctx: CanvasRenderingContext2D): void {
    const skin = this.saveManager.getSkin();

    // Trail
    if (this.trail.length > 1) {
      for (let i = 1; i < this.trail.length; i++) {
        const t = i / this.trail.length;
        ctx.strokeStyle = skin.trail;
        ctx.globalAlpha = t * 0.55;
        ctx.lineWidth = PLAYER_RADIUS * 1.4 * t;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y);
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Shield bubble
    if (this.shieldCount > 0) {
      ctx.save();
      ctx.strokeStyle = '#06ffa5';
      ctx.fillStyle = 'rgba(6, 255, 165, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.px, this.py, PLAYER_RADIUS + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Core glow
    ctx.save();
    if (this.invulnTimer > 0 && Math.floor(this.worldTime * 20) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }
    const grad = ctx.createRadialGradient(this.px, this.py, 2, this.px, this.py, PLAYER_RADIUS * 1.8);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, skin.primary);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.px, this.py, PLAYER_RADIUS * 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = skin.primary;
    ctx.beginPath();
    ctx.arc(this.px, this.py, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.px, this.py, PLAYER_RADIUS * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
