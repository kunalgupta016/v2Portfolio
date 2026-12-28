import Phaser from 'phaser';
import { Sound } from '../audio/SoundEngine';
import { CombatSystem } from '../systems/CombatSystem';
import type { BossHudState, EnemyKind, EnemySpawn, PlatformDef } from '../types/game';
import { Player } from './Player';

type EnemyState = 'patrol' | 'chase' | 'telegraph' | 'attack' | 'recover' | 'leap_air';
type YakshaPattern = 0 | 1 | 2; // 0: Cleave, 1: Leap Slam, 2: Frost Dash

interface EnemyConfig {
  maxHp: number;
  speed: number;
  aggroRange: number;
  attackRange: number;
  telegraphDuration: number;
  attackDuration: number;
  recoverDuration: number;
  damage: number;
  goldDrop: number;
  soulDrop: number;
  texture: string;
}

const ENEMY_CONFIGS: Record<EnemyKind, EnemyConfig> = {
  sepoy: {
    maxHp: 45,
    speed: 135,
    aggroRange: 290,
    attackRange: 54,
    telegraphDuration: 0.38,
    attackDuration: 0.18,
    recoverDuration: 0.55,
    damage: 14,
    goldDrop: 12,
    soulDrop: 6,
    texture: 'enemy_sepoy',
  },
  archer: {
    maxHp: 38,
    speed: 95,
    aggroRange: 380,
    attackRange: 320,
    telegraphDuration: 0.5,
    attackDuration: 0.14,
    recoverDuration: 1.05,
    damage: 12,
    goldDrop: 14,
    soulDrop: 7,
    texture: 'enemy_archer',
  },
  brute: {
    maxHp: 110,
    speed: 75,
    aggroRange: 270,
    attackRange: 66,
    telegraphDuration: 0.55,
    attackDuration: 0.24,
    recoverDuration: 0.9,
    damage: 24,
    goldDrop: 26,
    soulDrop: 15,
    texture: 'enemy_brute',
  },
  yaksha: {
    maxHp: 420,
    speed: 120,
    aggroRange: 900,
    attackRange: 88,
    telegraphDuration: 0.48,
    attackDuration: 0.3,
    recoverDuration: 0.72,
    damage: 24,
    goldDrop: 120,
    soulDrop: 80,
    texture: 'enemy_yaksha',
  },
};

export class Enemy {
  public readonly kind: EnemyKind;
  public readonly isCaptain: boolean;
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  public hp: number;
  public readonly maxHp: number;
  public facing: 1 | -1 = -1;
  public alive = true;
  public bossActive = false;

  private readonly scene: Phaser.Scene;
  private readonly combat: CombatSystem;
  private readonly cfg: EnemyConfig;
  private readonly scaledSpeed: number;
  private readonly scaledDamage: number;
  private readonly stage: number;
  private readonly spawnX: number;
  private readonly spawnY: number;
  private readonly patrolMinX: number;
  private readonly patrolMaxX: number;
  private readonly projectiles: Phaser.Physics.Arcade.Group;

  private state: EnemyState = 'patrol';
  private stateTimer = 0;
  private meleeHitCooldown = 0;
  private hitFlashTimer = 0;
  private attackDealtDamage = false;
  private captainPattern = 0;

  // Telegraph visuals
  private readonly telegraphText: Phaser.GameObjects.Text;
  private aimGraphics: Phaser.GameObjects.Graphics | null = null;
  private aimTargetX = 0;
  private aimTargetY = 0;

  // Boss pattern cycling
  private yakshaPattern: YakshaPattern = 0;
  private leapLaunched = false;

  constructor(
    scene: Phaser.Scene,
    combat: CombatSystem,
    spawn: EnemySpawn,
    spriteGroup: Phaser.Physics.Arcade.Group,
    projectiles: Phaser.Physics.Arcade.Group,
    stage = 1
  ) {
    this.scene = scene;
    this.combat = combat;
    this.kind = spawn.kind;
    this.isCaptain = Boolean(spawn.isCaptain);
    this.cfg = ENEMY_CONFIGS[spawn.kind];

    const stageIdx = Math.max(0, stage - 1);
    const hpScale = 1 + stageIdx * 0.14;
    const dmgScale = 1 + stageIdx * 0.1;
    const spdScale = 1 + stageIdx * 0.03;

    const baseHp = this.isCaptain ? this.cfg.maxHp * 1.85 : this.cfg.maxHp;
    this.maxHp = Math.round(baseHp * hpScale);
    this.hp = this.maxHp;
    this.scaledDamage = Math.round(this.cfg.damage * dmgScale);
    this.scaledSpeed = Math.round(this.cfg.speed * spdScale);
    this.stage = stage;
    this.projectiles = projectiles;

    this.patrolMinX = spawn.patrolMinX ?? spawn.x - 90;
    this.patrolMaxX = spawn.patrolMaxX ?? spawn.x + 90;

    let chosenTex = this.cfg.texture;
    if (spawn.customTexture && scene.textures.exists(spawn.customTexture)) {
      chosenTex = spawn.customTexture;
    } else if (spawn.kind === 'sepoy' && (stage >= 4 || this.isCaptain)) {
      chosenTex = scene.textures.exists('enemy_sepoy_frost') ? 'enemy_sepoy_frost' : chosenTex;
    } else if (spawn.kind === 'archer' && stage >= 5) {
      chosenTex = scene.textures.exists('enemy_archer_eclipse') ? 'enemy_archer_eclipse' : chosenTex;
    } else if (spawn.kind === 'brute' && (stage >= 6 || this.isCaptain)) {
      chosenTex = scene.textures.exists('enemy_brute_obsidian') ? 'enemy_brute_obsidian' : chosenTex;
    }

    this.sprite = spriteGroup.create(spawn.x, spawn.y, chosenTex) as Phaser.Physics.Arcade.Sprite;
    this.sprite.setDepth(22);
    if (this.isCaptain) {
      this.sprite.setScale(1.22);
      this.sprite.setTint(0xfde68a);
    }
    // Snap enemy cleanly onto the top surface of its platform so it never spawns inside the floor
    this.sprite.setY(spawn.y - this.sprite.displayHeight * 0.5 - 4);
    this.spawnX = spawn.x;
    this.spawnY = this.sprite.y;
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const bw = Math.round(this.sprite.width * (spawn.kind === 'yaksha' ? 0.65 : 0.68));
    const bh = Math.round(this.sprite.height * 0.88);
    body.setSize(bw, bh);
    body.setOffset(
      Math.round((this.sprite.width - bw) / 2),
      Math.round(this.sprite.height - bh)
    );

    this.telegraphText = scene.add
      .text(spawn.x, spawn.y - this.sprite.height * 0.65, '!', {
        fontFamily: 'monospace',
        fontSize: spawn.kind === 'yaksha' ? '26px' : '22px',
        fontStyle: 'bold',
        color: '#fbbf24',
        stroke: '#7f1d1d',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(70)
      .setVisible(false);

    if (this.kind === 'archer') {
      this.aimGraphics = scene.add.graphics().setDepth(21);
    }
  }

  public activateBoss(): void {
    if (this.kind !== 'yaksha' || this.bossActive) return;
    this.bossActive = true;
    this.state = 'chase';
    this.combat.shake(0.012, 320);
    Sound.playBossRoar();
  }

  public takeDamage(
    rawAmount: number,
    attackerX: number,
    isFinisher = false
  ): { killed: boolean; isCrit: boolean } {
    if (!this.alive || this.meleeHitCooldown > 0) {
      return { killed: false, isCrit: false };
    }

    this.meleeHitCooldown = 0.16;

    const backstab = this.combat.isBackstab(attackerX, this.sprite.x, this.facing);
    let finalDamage = rawAmount;
    let isCrit = false;

    if (this.kind === 'brute') {
      if (backstab) {
        finalDamage = Math.round(rawAmount * 2.2);
        isCrit = true;
      } else {
        finalDamage = Math.max(1, Math.round(rawAmount * 0.5));
      }
    } else if (backstab) {
      finalDamage = Math.round(rawAmount * 1.5);
      isCrit = true;
    }

    this.hp = Math.max(0, this.hp - finalDamage);
    this.hitFlashTimer = 0.12;

    // Knockback (less on brute & boss)
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const knockDir = this.sprite.x >= attackerX ? 1 : -1;
    const knockScale = this.kind === 'yaksha' ? 0.22 : this.kind === 'brute' ? 0.35 : 1;
    if (this.state !== 'telegraph' || this.kind === 'sepoy' || this.kind === 'archer') {
      body.setVelocityX(knockDir * 170 * knockScale);
    }

    // Impact juice
    this.combat.triggerHitstop(isCrit || isFinisher ? 85 : 45);
    this.combat.shake(isCrit || isFinisher ? 0.008 : 0.004, 110);
    this.combat.spawnDamageText(this.sprite.x, this.sprite.y - 26, finalDamage, isCrit);
    this.combat.spawnHitParticles(
      this.sprite.x,
      this.sprite.y - 6,
      isCrit ? 0xfbbf24 : 0xf43f5e
    );
    Sound.playHit(isCrit);

    if (this.hp <= 0) {
      this.die();
      return { killed: true, isCrit };
    }

    return { killed: false, isCrit };
  }

  public applyChakramHit(rawAmount: number, sourceX: number): { killed: boolean; isCrit: boolean } {
    const prevCooldown = this.meleeHitCooldown;
    this.meleeHitCooldown = 0;
    const res = this.takeDamage(rawAmount, sourceX, false);
    this.meleeHitCooldown = prevCooldown;
    return res;
  }

  public getLoot(): { gold: number; souls: number } {
    return { gold: this.cfg.goldDrop, souls: this.cfg.soulDrop };
  }

  public update(dtSec: number, player: Player): void {
    if (!this.alive) return;

    this.meleeHitCooldown = Math.max(0, this.meleeHitCooldown - dtSec);
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dtSec);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const px = player.sprite.x;
    const py = player.sprite.y;
    const dx = px - this.sprite.x;
    const dy = py - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    // Visual hit flash / telegraph tint
    if (this.hitFlashTimer > 0) {
      this.sprite.setTint(0xffffff);
    } else if (this.state === 'telegraph') {
      const pulse = Math.floor(this.stateTimer * 18) % 2 === 0;
      this.sprite.setTint(pulse ? 0xfbbf24 : 0xef4444);
    } else {
      this.sprite.clearTint();
    }

    // Update telegraph indicator position
    this.telegraphText.setPosition(this.sprite.x, this.sprite.y - this.sprite.height * 0.62);
    this.telegraphText.setVisible(this.state === 'telegraph');

    if (this.kind === 'yaksha') {
      this.updateYaksha(dtSec, player, body, dx, dist);
    } else {
      this.updateStandardEnemy(dtSec, player, body, dx, dy, dist);
    }

    // Never allow villains to walk or be knocked into chasms
    if (this.sprite.x < this.patrolMinX) {
      this.sprite.x = this.patrolMinX;
      if (body.velocity.x < 0) body.setVelocityX(0);
    } else if (this.sprite.x > this.patrolMaxX) {
      this.sprite.x = this.patrolMaxX;
      if (body.velocity.x > 0) body.setVelocityX(0);
    }
    if (this.sprite.y > 820) {
      this.sprite.setPosition(this.spawnX, this.spawnY);
      body.setVelocity(0, 0);
    }

    this.sprite.setFlipX(this.facing === -1);
  }

  private updateStandardEnemy(
    dtSec: number,
    player: Player,
    body: Phaser.Physics.Arcade.Body,
    dx: number,
    dy: number,
    dist: number
  ): void {
    const px = player.sprite.x;
    const py = player.sprite.y;

    switch (this.state) {
      case 'patrol': {
        body.setVelocityX(this.facing * this.scaledSpeed * 0.55);
        if (this.sprite.x <= this.patrolMinX) this.facing = 1;
        else if (this.sprite.x >= this.patrolMaxX) this.facing = -1;

        if (dist <= this.cfg.aggroRange && Math.abs(dy) < 160) {
          this.state = 'chase';
        }
        break;
      }

      case 'chase': {
        this.facing = dx >= 0 ? 1 : -1;

        if (this.kind === 'archer') {
          if (dist < 145) {
            // Back away to maintain mid-range
            body.setVelocityX(-this.facing * this.scaledSpeed * 0.9);
          } else if (dist > this.cfg.attackRange * 0.9) {
            body.setVelocityX(this.facing * this.scaledSpeed);
          } else {
            body.setVelocityX(0);
            this.enterTelegraph(px, py);
          }
        } else {
          if (dist <= this.cfg.attackRange && Math.abs(dy) < 60) {
            body.setVelocityX(0);
            this.enterTelegraph(px, py);
          } else {
            body.setVelocityX(this.facing * this.scaledSpeed);
          }
        }

        if (dist > this.cfg.aggroRange * 1.65) {
          this.state = 'patrol';
        }
        break;
      }

      case 'telegraph': {
        body.setVelocityX(0);
        this.stateTimer -= dtSec;

        if (this.kind === 'archer' && this.aimGraphics) {
          this.aimTargetX = px;
          this.aimTargetY = py - 6;
          this.aimGraphics.clear();
          this.aimGraphics.lineStyle(2, 0xef4444, 0.78);
          this.aimGraphics.beginPath();
          this.aimGraphics.moveTo(this.sprite.x + this.facing * 12, this.sprite.y - 6);
          this.aimGraphics.lineTo(this.aimTargetX, this.aimTargetY);
          this.aimGraphics.strokePath();
        }

        if (this.stateTimer <= 0) {
          if (this.aimGraphics) this.aimGraphics.clear();
          this.enterAttack(body);
        }
        break;
      }

      case 'attack': {
        this.stateTimer -= dtSec;

        if (this.kind === 'archer') {
          if (!this.attackDealtDamage) {
            this.attackDealtDamage = true;
            if (this.stage >= 4) {
              this.fireArrowFan(this.aimTargetX, this.aimTargetY, 3, 0.17);
            } else {
              this.fireArrow(this.aimTargetX, this.aimTargetY);
            }
          }
        } else {
          if (!this.attackDealtDamage) {
            const reach = this.kind === 'brute' ? 66 : 52;
            const hitX = this.sprite.x + this.facing * (reach * 0.45);
            const hitY = this.sprite.y;
            if (
              Math.abs(px - hitX) <= reach * 0.55 + 12 &&
              Math.abs(py - hitY) <= 36
            ) {
              if (player.takeDamage(this.scaledDamage, this.sprite.x)) {
                this.attackDealtDamage = true;
              }
            }
          }
        }

        if (this.stateTimer <= 0) {
          this.state = 'recover';
          this.stateTimer = this.cfg.recoverDuration;
          body.setVelocityX(0);
        }
        break;
      }

      case 'recover': {
        body.setVelocityX(0);
        this.stateTimer -= dtSec;
        if (this.stateTimer <= 0) {
          this.state = 'chase';
        }
        break;
      }

      case 'leap_air': {
        this.state = 'chase';
        break;
      }
    }
  }

  private updateYaksha(
    dtSec: number,
    player: Player,
    body: Phaser.Physics.Arcade.Body,
    dx: number,
    dist: number
  ): void {
    if (!this.bossActive) {
      body.setVelocityX(0);
      return;
    }

    const px = player.sprite.x;
    const py = player.sprite.y;

    switch (this.state) {
      case 'patrol':
      case 'chase': {
        this.facing = dx >= 0 ? 1 : -1;
        const desiredRange = this.yakshaPattern === 0 ? 85 : this.yakshaPattern === 1 ? 230 : 280;

        if (dist <= desiredRange) {
          body.setVelocityX(0);
          this.enterTelegraph(px, py);
        } else {
          body.setVelocityX(this.facing * this.scaledSpeed);
        }
        break;
      }

      case 'telegraph': {
        body.setVelocityX(0);
        this.stateTimer -= dtSec;
        if (this.stateTimer <= 0) {
          this.enterYakshaAttack(body, dx);
        }
        break;
      }

      case 'leap_air': {
        if (!this.leapLaunched) {
          this.leapLaunched = true;
          const jumpVx = Phaser.Math.Clamp(dx * 1.45, -340, 340);
          body.setVelocity(jumpVx, -520);
        }
        const onFloor = body.blocked.down || body.touching.down;
        if (onFloor && body.velocity.y >= 0 && this.stateTimer > 0.1) {
          body.setVelocityX(0);
          this.combat.shake(0.015, 220);
          this.combat.spawnHitParticles(this.sprite.x, this.sprite.y + 18, 0x38bdf8);
          this.spawnShockwave(-1);
          this.spawnShockwave(1);
          this.yakshaPattern = ((this.yakshaPattern + 1) % 3) as YakshaPattern;
          this.state = 'recover';
          this.stateTimer = this.cfg.recoverDuration;
        }
        this.stateTimer += dtSec;
        break;
      }

      case 'attack': {
        this.stateTimer -= dtSec;
        if (this.yakshaPattern === 2) {
          // Frost Dash
          body.setVelocityX(this.facing * 520);
          if (!this.attackDealtDamage) {
            if (Math.abs(px - this.sprite.x) <= 44 && Math.abs(py - this.sprite.y) <= 44) {
              if (player.takeDamage(22, this.sprite.x)) {
                this.attackDealtDamage = true;
              }
            }
          }
        } else {
          // Heavy Glaive Cleave
          if (!this.attackDealtDamage) {
            const hitX = this.sprite.x + this.facing * 44;
            if (Math.abs(px - hitX) <= 58 && Math.abs(py - this.sprite.y) <= 48) {
              if (player.takeDamage(this.scaledDamage, this.sprite.x)) {
                this.attackDealtDamage = true;
              }
            }
          }
        }

        if (this.stateTimer <= 0) {
          body.setVelocityX(0);
          this.yakshaPattern = ((this.yakshaPattern + 1) % 3) as YakshaPattern;
          this.state = 'recover';
          this.stateTimer = this.cfg.recoverDuration;
        }
        break;
      }

      case 'recover': {
        body.setVelocityX(0);
        this.stateTimer -= dtSec;
        if (this.stateTimer <= 0) {
          this.state = 'chase';
        }
        break;
      }
    }
  }

  private enterTelegraph(targetX: number, targetY: number): void {
    this.state = 'telegraph';
    this.stateTimer = this.cfg.telegraphDuration;
    this.aimTargetX = targetX;
    this.aimTargetY = targetY;
    this.attackDealtDamage = false;
    Sound.playTelegraph();
  }

  private enterAttack(body: Phaser.Physics.Arcade.Body): void {
    this.state = 'attack';
    this.stateTimer = this.cfg.attackDuration;
    this.attackDealtDamage = false;

    if (this.kind === 'archer') {
      return;
    }

    if (this.isCaptain) {
      this.captainPattern = (this.captainPattern + 1) % 2;
      if (this.captainPattern === 1) {
        // Gatekeeper special: shockwave + spread projectile burst
        this.combat.shake(0.008, 150);
        this.spawnShockwave(this.facing);
        this.fireArrowFan(this.sprite.x + this.facing * 220, this.sprite.y - 8, 3, 0.2);
        return;
      }
    }

    if (this.kind === 'sepoy') {
      if (this.stage >= 3) {
        // Leap-pounce ambush attack
        body.setVelocity(this.facing * 255, -310);
        this.combat.spawnSlashArc(this.sprite.x + this.facing * 12, this.sprite.y - 8, this.facing, 1);
      } else {
        body.setVelocityX(this.facing * 230);
      }
    } else if (this.kind === 'brute') {
      body.setVelocityX(this.facing * 115);
      this.combat.shake(0.006, 130);
      if (this.stage >= 5) {
        // Ground-slam traveling shockwave
        this.spawnShockwave(this.facing);
      }
    }
  }

  private enterYakshaAttack(body: Phaser.Physics.Arcade.Body, dx: number): void {
    this.facing = dx >= 0 ? 1 : -1;
    this.attackDealtDamage = false;

    if (this.yakshaPattern === 1) {
      this.state = 'leap_air';
      this.leapLaunched = false;
      this.stateTimer = 0;
    } else if (this.yakshaPattern === 2) {
      this.state = 'attack';
      this.stateTimer = 0.36;
      Sound.playBossRoar();
    } else {
      this.state = 'attack';
      this.stateTimer = this.cfg.attackDuration;
      body.setVelocityX(this.facing * 240);
      this.combat.spawnSlashArc(this.sprite.x + this.facing * 14, this.sprite.y - 6, this.facing, 2);
    }
  }

  private fireArrowFan(targetX: number, targetY: number, count: number, spreadStep: number): void {
    const startX = this.sprite.x + this.facing * 14;
    const startY = this.sprite.y - 6;
    const baseAngle = Math.atan2(targetY - startY, targetX - startX);
    const speed = 390;
    const half = (count - 1) / 2;

    for (let i = 0; i < count; i++) {
      const arrow = this.projectiles.get(startX, startY, 'arrow') as Phaser.Physics.Arcade.Sprite | null;
      if (!arrow) continue;
      const angle = baseAngle + (i - half) * spreadStep;
      arrow.setActive(true).setVisible(true).setDepth(28);
      arrow.setRotation(angle);
      arrow.setTint(0x67e8f9);
      const body = arrow.body as Phaser.Physics.Arcade.Body;
      body.enable = true;
      body.setAllowGravity(false);
      body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      arrow.setData('damage', Math.max(8, Math.round(this.scaledDamage * 0.85)));
      arrow.setData('lifetime', 1.9);
    }
  }

  private fireArrow(targetX: number, targetY: number): void {
    const startX = this.sprite.x + this.facing * 14;
    const startY = this.sprite.y - 6;
    const arrow = this.projectiles.get(startX, startY, 'arrow') as Phaser.Physics.Arcade.Sprite | null;
    if (!arrow) return;

    const angle = Math.atan2(targetY - startY, targetX - startX);
    const speed = 420;

    arrow.setActive(true).setVisible(true).setDepth(28);
    arrow.setRotation(angle);
    arrow.clearTint();
    const body = arrow.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setAllowGravity(false);
    body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    arrow.setData('damage', this.scaledDamage);
    arrow.setData('lifetime', 2.0);
  }

  private spawnShockwave(dir: -1 | 1): void {
    const key = this.scene.textures.exists('slash_arc') ? 'slash_arc' : 'arrow';
    const wave = this.projectiles.get(
      this.sprite.x + dir * 24,
      this.sprite.y + 16,
      key
    ) as Phaser.Physics.Arcade.Sprite | null;
    if (!wave) return;

    wave.setActive(true).setVisible(true).setDepth(28);
    wave.setTint(0x38bdf8);
    wave.setFlipX(dir < 0);
    wave.setScale(1.1, 0.85);
    const body = wave.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setAllowGravity(false);
    body.setVelocity(dir * 320, 0);
    wave.setData('damage', 20);
    wave.setData('lifetime', 1.4);
  }

  private die(): void {
    this.alive = false;
    this.telegraphText.destroy();
    if (this.aimGraphics) {
      this.aimGraphics.destroy();
      this.aimGraphics = null;
    }

    this.combat.spawnHitParticles(
      this.sprite.x,
      this.sprite.y,
      this.kind === 'yaksha' ? 0x38bdf8 : 0xf97316
    );
    if (this.kind === 'yaksha') {
      this.combat.shake(0.02, 420);
      Sound.playBossRoar();
    }

    this.sprite.destroy();
  }
}

export class EnemyManager {
  private readonly scene: Phaser.Scene;
  private readonly enemyGroup: Phaser.Physics.Arcade.Group;
  private readonly projectileGroup: Phaser.Physics.Arcade.Group;
  private readonly pickupGroup: Phaser.Physics.Arcade.Group;
  private readonly enemies: Enemy[] = [];
  private readonly bossTriggerX: number;

  private boss: Enemy | null = null;
  private bossDefeated = false;
  private kills = 0;

  constructor(
    scene: Phaser.Scene,
    combat: CombatSystem,
    spawns: EnemySpawn[],
    bossTriggerX: number,
    stage = 1,
    platforms: PlatformDef[] = []
  ) {
    this.scene = scene;
    this.bossTriggerX = bossTriggerX;

    this.enemyGroup = scene.physics.add.group();
    this.projectileGroup = scene.physics.add.group({ allowGravity: false });
    this.pickupGroup = scene.physics.add.group({ allowGravity: true });

    for (const rawSpawn of spawns) {
      const spawn = this.snapSpawnToPlatform(rawSpawn, platforms);
      const enemy = new Enemy(scene, combat, spawn, this.enemyGroup, this.projectileGroup, stage);
      this.enemies.push(enemy);
      if (spawn.kind === 'yaksha') {
        this.boss = enemy;
      }
    }
  }

  private snapSpawnToPlatform(spawn: EnemySpawn, platforms: PlatformDef[]): EnemySpawn {
    if (platforms.length === 0) return spawn;

    // Find platforms horizontally containing spawn.x, choosing the one whose top is closest to spawn.y
    const candidates = platforms.filter(
      (p) => spawn.x >= p.x - 16 && spawn.x <= p.x + p.width + 16
    );
    if (candidates.length === 0) return spawn;

    let best = candidates[0];
    let bestDiff = Math.abs(best.y - spawn.y);
    for (let i = 1; i < candidates.length; i++) {
      const p = candidates[i];
      // Check both surface-aligned (p.y == spawn.y) and center-aligned (p.y - 50 == spawn.y)
      const diff = Math.min(Math.abs(p.y - spawn.y), Math.abs(p.y - 50 - spawn.y));
      if (diff < bestDiff) {
        best = p;
        bestDiff = diff;
      }
    }

    const safeMinX = best.x + 26;
    const safeMaxX = best.x + best.width - 26;
    const clampedX = Phaser.Math.Clamp(spawn.x, safeMinX, safeMaxX);

    return {
      ...spawn,
      x: clampedX,
      y: best.y,
      patrolMinX: Math.max(safeMinX, spawn.patrolMinX ?? safeMinX),
      patrolMaxX: Math.min(safeMaxX, spawn.patrolMaxX ?? safeMaxX),
    };
  }

  public getEnemySprites(): Phaser.Physics.Arcade.Group {
    return this.enemyGroup;
  }

  public getEnemyProjectiles(): Phaser.Physics.Arcade.Group {
    return this.projectileGroup;
  }

  public isBossDefeated(): boolean {
    return this.bossDefeated;
  }

  public getKills(): number {
    return this.kills;
  }

  public getAliveCount(): number {
    let count = 0;
    for (const enemy of this.enemies) {
      if (enemy.alive) count += 1;
    }
    return count;
  }

  public isStageCaptainAlive(): boolean {
    for (const enemy of this.enemies) {
      if (enemy.alive && enemy.isCaptain) return true;
    }
    return false;
  }

  public getBossHudState(): BossHudState {
    if (!this.boss) {
      return {
        active: false,
        name: 'Mahabali Shishira',
        title: 'Pir Panjal Frost-Yaksha',
        hp: 0,
        maxHp: 420,
      };
    }

    return {
      active: this.boss.bossActive && this.boss.alive,
      name: 'Mahabali Shishira',
      title: 'Pir Panjal Frost-Yaksha',
      hp: Math.max(0, this.boss.hp),
      maxHp: this.boss.maxHp,
    };
  }

  public update(dtSec: number, player: Player): void {
    // Activate boss when player crosses trigger
    if (this.boss && !this.boss.bossActive && player.sprite.x >= this.bossTriggerX) {
      this.boss.activateBoss();
    }

    const attackBox = player.getAttackHitbox();
    const chakrams = player.getChakrams().getChildren() as Phaser.Physics.Arcade.Sprite[];

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

      enemy.update(dtSec, player);
      if (!enemy.alive) continue;

      // Player melee hitbox check
      if (attackBox) {
        const halfW = attackBox.width * 0.5 + enemy.sprite.width * 0.35;
        const halfH = attackBox.height * 0.5 + enemy.sprite.height * 0.4;
        if (
          Math.abs(enemy.sprite.x - attackBox.x) <= halfW &&
          Math.abs(enemy.sprite.y - attackBox.y) <= halfH
        ) {
          const prevHp = enemy.hp;
          const res = enemy.takeDamage(
            attackBox.damage,
            player.sprite.x,
            attackBox.comboStep === 2
          );
          if (enemy.hp < prevHp) {
            player.incrementCombo();
          }
          if (res.killed) {
            this.handleEnemyKilled(enemy);
            continue;
          }
        }
      }

      // Player chakram overlap check
      for (const proj of chakrams) {
        if (!proj.active) continue;
        const hitSet = proj.getData('hitSet') as Set<object> | undefined;
        if (hitSet && hitSet.has(enemy)) continue;

        const dist = Phaser.Math.Distance.Between(
          proj.x,
          proj.y,
          enemy.sprite.x,
          enemy.sprite.y
        );
        if (dist <= enemy.sprite.width * 0.45 + 14) {
          hitSet?.add(enemy);
          const dmg = (proj.getData('damage') as number | undefined) ?? 24;
          const res = enemy.applyChakramHit(dmg, proj.x);
          player.incrementCombo();
          if (res.killed) {
            this.handleEnemyKilled(enemy);
            break;
          }
        }
      }
    }

    this.updateProjectiles(dtSec, player);
    this.updatePickups(dtSec, player);
  }

  private handleEnemyKilled(enemy: Enemy): void {
    this.kills += 1;
    if (enemy.kind === 'yaksha') {
      this.bossDefeated = true;
    }

    const loot = enemy.getLoot();
    const soulOrbs = enemy.kind === 'yaksha' ? 6 : enemy.isCaptain ? 4 : 2;
    const soulPerOrb = Math.max(1, Math.round(loot.souls / soulOrbs));

    this.spawnPickup(enemy.sprite.x - 10, enemy.sprite.y - 10, 'gold_coin', loot.gold, 0);
    for (let i = 0; i < soulOrbs; i++) {
      const ox = enemy.sprite.x + Phaser.Math.Between(-22, 22);
      const oy = enemy.sprite.y - Phaser.Math.Between(10, 26);
      this.spawnPickup(ox, oy, 'soul_orb', 0, soulPerOrb);
    }
  }

  private spawnPickup(
    x: number,
    y: number,
    texture: 'gold_coin' | 'soul_orb',
    gold: number,
    souls: number
  ): void {
    if (!this.scene.textures.exists(texture)) return;
    const item = this.pickupGroup.create(x, y, texture) as Phaser.Physics.Arcade.Sprite;
    item.setDepth(26);
    item.setScale(texture === 'soul_orb' ? 1.45 : 1.25);
    item.setData('gold', gold);
    item.setData('souls', souls);
    item.setData('age', 0);

    const haloColor = texture === 'soul_orb' ? 0x38bdf8 : 0xfbbf24;
    const halo = this.scene.add.circle(x, y, texture === 'soul_orb' ? 16 : 12, haloColor, 0.36).setDepth(25);
    item.setData('halo', halo);

    const body = item.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocity(Phaser.Math.Between(-75, 75), Phaser.Math.Between(-135, -75));
    body.setDrag(110, 0);
  }

  private updateProjectiles(dtSec: number, player: Player): void {
    const children = this.projectileGroup.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const proj of children) {
      if (!proj.active) continue;

      const life = ((proj.getData('lifetime') as number | undefined) ?? 0) - dtSec;
      proj.setData('lifetime', life);

      const dist = Phaser.Math.Distance.Between(
        proj.x,
        proj.y,
        player.sprite.x,
        player.sprite.y
      );
      if (dist <= 22) {
        const dmg = (proj.getData('damage') as number | undefined) ?? 12;
        if (player.takeDamage(dmg, proj.x)) {
          proj.destroy();
          continue;
        }
      }

      if (life <= 0) {
        proj.destroy();
      }
    }
  }

  private updatePickups(dtSec: number, player: Player): void {
    const children = this.pickupGroup.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const item of children) {
      if (!item.active) continue;

      const age = ((item.getData('age') as number | undefined) ?? 0) + dtSec;
      item.setData('age', age);

      const halo = item.getData('halo') as Phaser.GameObjects.Arc | undefined;
      if (halo) {
        halo.setPosition(item.x, item.y);
        halo.setScale(0.9 + Math.sin(age * 8) * 0.22);
      }

      const body = item.body as Phaser.Physics.Arcade.Body;
      // Gentle settle after initial pop
      if (age > 0.28) {
        body.setVelocityY(Math.sin(age * 6) * 20);
      }

      const dist = Phaser.Math.Distance.Between(
        item.x,
        item.y,
        player.sprite.x,
        player.sprite.y
      );

      if (dist <= 165 && age > 0.14) {
        const angle = Math.atan2(player.sprite.y - item.y, player.sprite.x - item.x);
        body.setVelocity(Math.cos(angle) * 380, Math.sin(angle) * 380);
      }

      if (dist <= 30) {
        const gold = (item.getData('gold') as number | undefined) ?? 0;
        const souls = (item.getData('souls') as number | undefined) ?? 0;
        player.addLoot(gold, souls);
        Sound.playPickup();

        if (souls > 0 || gold > 0) {
          const label = souls > 0 ? `+${souls} SOULS` : `+${gold} GOLD`;
          const color = souls > 0 ? '#7dd3fc' : '#fde68a';
          const popup = this.scene.add
            .text(player.sprite.x, player.sprite.y - 38, label, {
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: '13px',
              fontStyle: 'bold',
              color,
              stroke: '#090b14',
              strokeThickness: 3,
            })
            .setOrigin(0.5)
            .setDepth(85);
          this.scene.tweens.add({
            targets: popup,
            y: popup.y - 24,
            alpha: 0,
            duration: 650,
            ease: 'Quad.easeOut',
            onComplete: () => popup.destroy(),
          });
        }

        halo?.destroy();
        item.destroy();
      }
    }
  }
}
