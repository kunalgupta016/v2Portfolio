import Phaser from 'phaser';

export class CombatSystem {
  private readonly scene: Phaser.Scene;
  private hitstopRemainingMs = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public triggerHitstop(durationMs: number): void {
    if (durationMs <= 0) return;
    this.hitstopRemainingMs = Math.max(this.hitstopRemainingMs, durationMs);
  }

  /**
   * Advances hitstop timer. Returns true while world combat/physics should freeze.
   */
  public update(dtMs: number): boolean {
    if (this.hitstopRemainingMs > 0) {
      this.hitstopRemainingMs = Math.max(0, this.hitstopRemainingMs - dtMs);
      return this.hitstopRemainingMs > 0;
    }
    return false;
  }

  public shake(intensity: number, durationMs: number): void {
    const cam = this.scene.cameras?.main;
    if (!cam) return;
    const normalized = intensity > 0.25 ? Math.min(0.04, intensity / 1000) : Math.min(0.04, intensity);
    cam.shake(durationMs, normalized);
  }

  public spawnDamageText(
    x: number,
    y: number,
    amount: number,
    isCrit: boolean,
    isHeal = false
  ): void {
    const rounded = Math.max(1, Math.round(amount));
    const offsetX = Phaser.Math.Between(-14, 14);
    const startX = x + offsetX;
    const startY = y - 10;

    let label = `${rounded}`;
    let color = '#fff1f2';
    let stroke = '#881337';
    let fontSize = '17px';

    if (isHeal) {
      label = `+${rounded}`;
      color = '#34d399';
      stroke = '#064e3b';
      fontSize = '18px';
    } else if (isCrit) {
      label = `CRIT! ${rounded}`;
      color = '#fbbf24';
      stroke = '#7c2d12';
      fontSize = '21px';
    }

    const txt = this.scene.add
      .text(startX, startY, label, {
        fontFamily: 'monospace',
        fontSize,
        fontStyle: 'bold',
        color,
        stroke,
        strokeThickness: isCrit ? 5 : 4,
      })
      .setOrigin(0.5)
      .setDepth(120);

    if (isCrit) {
      txt.setScale(1.25);
    }

    this.scene.tweens.add({
      targets: txt,
      y: startY - (isCrit ? 52 : 38),
      alpha: 0,
      scale: isCrit ? 0.95 : 0.85,
      duration: isCrit ? 760 : 620,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        txt.destroy();
      },
    });
  }

  public spawnSlashArc(x: number, y: number, facing: 1 | -1, comboStep: number): void {
    if (!this.scene.textures.exists('slash_arc')) return;

    const arc = this.scene.add
      .image(x + facing * (comboStep === 2 ? 28 : 22), y, 'slash_arc')
      .setDepth(60)
      .setFlipX(facing < 0);

    if (comboStep === 0) {
      arc.setTint(0xe0f2fe);
      arc.setAngle(facing * -14);
      arc.setScale(0.95, 0.9);
    } else if (comboStep === 1) {
      arc.setTint(0xfef3c7);
      arc.setAngle(facing * 16);
      arc.setScale(1.05, -0.95);
    } else {
      arc.setTint(0xfb923c);
      arc.setAngle(0);
      arc.setScale(1.38, 1.22);
    }

    this.scene.tweens.add({
      targets: arc,
      alpha: 0,
      scaleX: arc.scaleX * 1.18,
      scaleY: arc.scaleY * 0.85,
      duration: 135,
      ease: 'Quad.easeOut',
      onComplete: () => {
        arc.destroy();
      },
    });
  }

  public spawnHitParticles(x: number, y: number, colorTint = 0xfbbf24): void {
    const key = this.scene.textures.exists('particle_spark')
      ? 'particle_spark'
      : 'particle_blood';
    if (!this.scene.textures.exists(key)) return;

    const count = 7;
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(18, 48);
      const p = this.scene.add
        .image(x, y, key)
        .setDepth(65)
        .setTint(colorTint)
        .setScale(Phaser.Math.FloatBetween(0.7, 1.25));

      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist + 10,
        alpha: 0,
        scale: 0.2,
        angle: Phaser.Math.Between(-180, 180),
        duration: Phaser.Math.Between(180, 320),
        ease: 'Cubic.easeOut',
        onComplete: () => {
          p.destroy();
        },
      });
    }
  }

  public isBackstab(attackerX: number, targetX: number, targetFacing: 1 | -1): boolean {
    return (targetFacing === 1 && attackerX < targetX) || (targetFacing === -1 && attackerX > targetX);
  }
}
