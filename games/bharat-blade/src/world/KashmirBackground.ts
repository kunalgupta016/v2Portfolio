import Phaser from 'phaser';
import type { LevelTheme } from '../types/game';

interface AmbientMote {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  rotSpeed: number;
  baseAlpha: number;
}

const DEFAULT_THEME: LevelTheme = {
  bgKey: 'bg_kashmir_art',
  bgTint: 0xc8d0e8,
  scrimTop: 0x090b16,
  scrimBottom: 0x0b0d18,
  scrimAlphaTop: 0.28,
  scrimAlphaBottom: 0.46,
  mistTint: 0xb4c2e1,
  snowCount: 20,
  snowWindX: -14,
  snowTint: 0xe0f2fe,
};

/**
 * High-quality, low-light painted Kashmir background with per-level biome artwork,
 * atmospheric contrast scrim, drifting mist, and wind-driven snow/leaves.
 */
export class KashmirBackground {
  private readonly scene: Phaser.Scene;
  private readonly width: number;
  private readonly height: number;
  private readonly theme: LevelTheme;

  private readonly backdropImage: Phaser.GameObjects.Image;
  private readonly lowLightOverlay: Phaser.GameObjects.Graphics;
  private readonly mistLayer: Phaser.GameObjects.TileSprite;
  private readonly motes: AmbientMote[] = [];

  private readonly panRangeX: number;
  private readonly panRangeY: number;
  private mistDrift = 0;

  constructor(scene: Phaser.Scene, theme?: LevelTheme) {
    this.scene = scene;
    this.theme = theme ?? DEFAULT_THEME;
    this.width = scene.scale.width || 1280;
    this.height = scene.scale.height || 720;

    const overscanW = this.width * 1.18;
    const overscanH = this.height * 1.08;
    this.panRangeX = overscanW - this.width;
    this.panRangeY = overscanH - this.height;

    const chosenKey = scene.textures.exists(this.theme.bgKey)
      ? this.theme.bgKey
      : 'bg_kashmir_art';

    this.backdropImage = scene.add
      .image(0, 0, chosenKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-60);
    this.backdropImage.setDisplaySize(overscanW, overscanH);
    this.backdropImage.setTint(this.theme.bgTint);
    this.backdropImage.setAlpha(0.66);

    // Per-level atmospheric scrim so foreground actors & platforms pop clearly
    this.lowLightOverlay = scene.add.graphics().setScrollFactor(0).setDepth(-50);
    this.lowLightOverlay.fillGradientStyle(
      this.theme.scrimTop,
      this.theme.scrimTop,
      this.theme.scrimBottom,
      this.theme.scrimBottom,
      this.theme.scrimAlphaTop,
      this.theme.scrimAlphaTop,
      this.theme.scrimAlphaBottom,
      this.theme.scrimAlphaBottom
    );
    this.lowLightOverlay.fillRect(0, 0, this.width, this.height);

    this.ensureMistTexture();
    this.mistLayer = scene.add
      .tileSprite(0, 0, this.width, this.height, 'bg_kashmir_mist')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-30)
      .setTint(this.theme.mistTint)
      .setAlpha(0.5);

    this.createAmbientMotes();
  }

  private ensureMistTexture(): void {
    if (this.scene.textures.exists('bg_kashmir_mist')) return;
    const w = 1280;
    const h = 720;
    const tex = this.scene.textures.createCanvas('bg_kashmir_mist', w, h);
    if (!tex) return;
    const ctx = tex.getContext();

    for (let i = 0; i < 6; i++) {
      const mx = i * 240 + 100;
      const my = h * 0.72 + (i % 2) * 35;
      const mist = ctx.createRadialGradient(mx, my, 12, mx, my, 240);
      mist.addColorStop(0, 'rgba(220, 232, 255, 0.16)');
      mist.addColorStop(0.55, 'rgba(180, 198, 235, 0.06)');
      mist.addColorStop(1, 'rgba(180, 198, 235, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(mx - 240, my - 130, 480, 260);
    }

    tex.refresh();
  }

  private createAmbientMotes(): void {
    if (this.scene.textures.exists('particle_leaf')) {
      for (let i = 0; i < 12; i++) {
        const sprite = this.scene.add
          .image(Math.random() * this.width, Math.random() * this.height, 'particle_leaf')
          .setScrollFactor(0)
          .setDepth(-15)
          .setScale(0.55 + Math.random() * 0.45)
          .setTint(this.theme.snowTint)
          .setAlpha(0.65);

        this.motes.push({
          sprite,
          vx: this.theme.snowWindX - Math.random() * 16,
          vy: 18 + Math.random() * 24,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 1.5 + Math.random() * 1.4,
          rotSpeed: (Math.random() - 0.5) * 2.2,
          baseAlpha: 0.65,
        });
      }
    }

    if (this.scene.textures.exists('particle_spark')) {
      for (let i = 0; i < this.theme.snowCount; i++) {
        const sprite = this.scene.add
          .image(Math.random() * this.width, Math.random() * this.height, 'particle_spark')
          .setScrollFactor(0)
          .setDepth(-18)
          .setScale(0.32 + Math.random() * 0.38)
          .setTint(this.theme.snowTint)
          .setAlpha(0.42);

        this.motes.push({
          sprite,
          vx: this.theme.snowWindX * 0.8 - Math.random() * 12,
          vy: 14 + Math.random() * 22,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 1.2 + Math.random() * 1.1,
          rotSpeed: 0,
          baseAlpha: 0.42,
        });
      }
    }
  }

  public update(cameraX: number, cameraY: number, dt: number): void {
    const safeDt = Math.min(dt, 0.1);

    const worldProgressX = Phaser.Math.Clamp(cameraX / 3320, 0, 1);
    const worldProgressY = Phaser.Math.Clamp(cameraY / 260, 0, 1);
    this.backdropImage.x = -worldProgressX * this.panRangeX;
    this.backdropImage.y = -worldProgressY * this.panRangeY;

    this.mistDrift += safeDt * 18;
    this.mistLayer.tilePositionX = cameraX * 0.35 + this.mistDrift;

    for (const mote of this.motes) {
      mote.swayPhase += mote.swaySpeed * safeDt;
      mote.sprite.x += (mote.vx + Math.sin(mote.swayPhase) * 14) * safeDt;
      mote.sprite.y += mote.vy * safeDt;
      if (mote.rotSpeed !== 0) {
        mote.sprite.rotation += mote.rotSpeed * safeDt;
      } else {
        mote.sprite.alpha = mote.baseAlpha * (0.65 + 0.35 * Math.sin(mote.swayPhase * 1.6));
      }

      if (mote.sprite.x < -24) mote.sprite.x = this.width + 24;
      if (mote.sprite.x > this.width + 24) mote.sprite.x = -24;
      if (mote.sprite.y > this.height + 24) {
        mote.sprite.y = -24;
        mote.sprite.x = Math.random() * this.width;
      }
    }
  }

  public destroy(): void {
    this.backdropImage.destroy();
    this.lowLightOverlay.destroy();
    this.mistLayer.destroy();
    for (const mote of this.motes) {
      mote.sprite.destroy();
    }
    this.motes.length = 0;
  }
}
