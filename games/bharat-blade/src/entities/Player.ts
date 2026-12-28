import Phaser from 'phaser';
import { Sound } from '../audio/SoundEngine';
import { CombatSystem } from '../systems/CombatSystem';
import type { InputActions, PlayerStats } from '../types/game';

interface AttackSpec {
  duration: number;
  activeStart: number;
  activeEnd: number;
  baseDamage: number;
  width: number;
  height: number;
  forwardSpeed: number;
}

const ATTACK_COMBO: readonly AttackSpec[] = [
  {
    duration: 0.2,
    activeStart: 0.03,
    activeEnd: 0.14,
    baseDamage: 18,
    width: 50,
    height: 40,
    forwardSpeed: 115,
  },
  {
    duration: 0.22,
    activeStart: 0.03,
    activeEnd: 0.15,
    baseDamage: 22,
    width: 54,
    height: 42,
    forwardSpeed: 135,
  },
  {
    duration: 0.3,
    activeStart: 0.05,
    activeEnd: 0.21,
    baseDamage: 34,
    width: 68,
    height: 48,
    forwardSpeed: 175,
  },
];

const MOVE_SPEED = 275;
const GROUND_ACCEL = 2600;
const GROUND_DECEL = 2800;
const AIR_ACCEL = 1900;
const AIR_DECEL = 1200;

const JUMP_VELOCITY = -515;
const DOUBLE_JUMP_VELOCITY = -475;
const WALL_JUMP_VX = 310;
const WALL_JUMP_VY = -495;
const WALL_SLIDE_MAX_FALL = 115;

const COYOTE_TIME = 0.11;
const JUMP_BUFFER_TIME = 0.12;

const ROLL_DURATION = 0.32;
const ROLL_IFRAME_DURATION = 0.24; // first 75% of roll
const ROLL_SPEED = 465;
const ROLL_COOLDOWN = 0.16;

const CHAKRAM_COOLDOWN = 1.8;
const CHAKRAM_SPEED = 560;
const CHAKRAM_LIFETIME = 0.9;

const COMBO_RESET_TIME = 0.55;
const HIT_COMBO_DECAY = 3.5;

export class Player {
  public readonly sprite: Phaser.Physics.Arcade.Sprite;

  private readonly scene: Phaser.Scene;
  private readonly combat: CombatSystem;
  private readonly chakrams: Phaser.Physics.Arcade.Group;

  private maxHp: number;
  private hp: number;
  private lives = 3;
  private readonly maxLives = 3;
  private flasks = 3;
  private readonly maxFlasks = 3;
  private gold = 0;
  private souls = 0;
  private readonly damageMultiplier: number;
  private readonly hasFrostLotus: boolean;
  private lastSafePos: { x: number; y: number };

  private facing: 1 | -1 = 1;
  private isDead = false;

  // Jump & movement timers
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private airJumpsLeft = 1;
  private wallJumpLockTimer = 0;

  // Roll state
  private isRolling = false;
  private rollElapsed = 0;
  private rollCooldownTimer = 0;
  private afterimageTimer = 0;

  // Melee combo state
  private isAttacking = false;
  private attackElapsed = 0;
  private comboStep = 0;
  private nextComboStep = 0;
  private comboWindowTimer = 0;
  private attackBuffered = false;

  // Hit counter & invulnerability
  private comboCount = 0;
  private hitComboDecayTimer = 0;
  private hurtInvulnTimer = 0;
  private hitFlashTimer = 0;

  // Chakram cooldown
  private chakramCooldownTimer = 0;

  // Animation
  private animTimer = 0;
  private animFrame = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    combat: CombatSystem,
    bonusMaxHpLevel = 0,
    bonusDamageLevel = 0,
    unlockedPowers: string[] = []
  ) {
    this.scene = scene;
    this.combat = combat;
    this.maxHp = 100 + bonusMaxHpLevel * 20;
    this.hp = this.maxHp;
    this.damageMultiplier = 1 + bonusDamageLevel * 0.15;
    this.hasFrostLotus = unlockedPowers.includes('frost_lotus');
    this.lastSafePos = { x, y };

    this.sprite = scene.physics.add.sprite(x, y, 'player_idle_0').setDepth(25);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setMaxVelocity(540, 920);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const bodyW = Math.min(22, Math.round(this.sprite.width * 0.6));
    const bodyH = Math.min(38, Math.round(this.sprite.height * 0.85));
    body.setSize(bodyW, bodyH);
    body.setOffset(
      Math.round((this.sprite.width - bodyW) / 2),
      Math.round(this.sprite.height - bodyH)
    );

    this.chakrams = scene.physics.add.group({
      allowGravity: false,
      maxSize: 6,
    });
  }

  public getStats(): PlayerStats {
    const cdTotal = this.hasFrostLotus ? 1.2 : CHAKRAM_COOLDOWN;
    return {
      hp: this.hp,
      maxHp: this.maxHp,
      lives: this.lives,
      maxLives: this.maxLives,
      flasks: this.flasks,
      maxFlasks: this.maxFlasks,
      gold: this.gold,
      souls: this.souls,
      comboCount: this.comboCount,
      chakramCooldownRatio: Phaser.Math.Clamp(this.chakramCooldownTimer / cdTotal, 0, 1),
      isRolling: this.isRolling,
      stage: 1,
      maxStages: 10,
      stageName: '',
      enemiesRemaining: 0,
      gateOpen: false,
    };
  }

  public restoreStageCarryover(carry: {
    hp: number;
    lives: number;
    flasks: number;
    gold: number;
    souls: number;
  }): void {
    this.lives = Math.max(1, Math.min(this.maxLives, carry.lives));
    this.hp = Math.min(this.maxHp, Math.max(1, carry.hp + 20));
    this.flasks = Math.min(this.maxFlasks, carry.flasks + 1);
    this.gold = carry.gold;
    this.souls = carry.souls;
    this.hurtInvulnTimer = 1.0;
  }

  public isInvulnerable(): boolean {
    if (this.hurtInvulnTimer > 0) return true;
    if (this.isRolling && this.rollElapsed < ROLL_IFRAME_DURATION) return true;
    return false;
  }

  public takeDamage(amount: number, sourceX: number): boolean {
    if (this.isDead || this.isInvulnerable()) return false;

    const dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    this.hurtInvulnTimer = 0.75;
    this.hitFlashTimer = 0.14;
    this.comboCount = 0;

    // Interrupt current attack on hurt, but keep roll logic clean
    this.isAttacking = false;
    this.attackBuffered = false;

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const knockDir = this.sprite.x >= sourceX ? 1 : -1;
    body.setVelocity(knockDir * 220, -230);

    this.combat.shake(0.01, 160);
    this.combat.spawnDamageText(this.sprite.x, this.sprite.y - 22, dmg, false);
    this.combat.spawnHitParticles(this.sprite.x, this.sprite.y, 0xe11d48);
    Sound.playPlayerHurt();

    if (this.hp <= 0) {
      this.consumeLifeOrDie(false);
    }
    return true;
  }

  public consumeLifeOrDie(fromPitfall = false): boolean {
    if (this.isDead) return false;

    if (this.lives > 1) {
      this.lives -= 1;
      this.hp = this.maxHp;
      this.hurtInvulnTimer = 1.8;
      this.isRolling = false;
      this.isAttacking = false;
      const body = this.sprite.body as Phaser.Physics.Arcade.Body;
      if (fromPitfall) {
        this.sprite.setPosition(this.lastSafePos.x, this.lastSafePos.y - 12);
        body.setVelocity(0, -140);
      } else {
        body.setVelocity(0, -180);
      }
      this.combat.shake(0.012, 220);
      this.spawnLeafBurst(0x38bdf8, 12);
      Sound.playHeal();
      return true;
    }

    this.lives = 0;
    this.hp = 0;
    this.isDead = true;
    return false;
  }

  public revive(): void {
    this.isDead = false;
    this.lives = 1;
    this.hp = Math.round(this.maxHp * 0.75);
    this.flasks = Math.max(1, this.flasks);
    this.hurtInvulnTimer = 1.8;
    this.isRolling = false;
    this.isAttacking = false;
    this.sprite.setPosition(this.lastSafePos.x, this.lastSafePos.y - 12);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, -180);
    this.spawnLeafBurst(0x34d399, 10);
    Sound.playHeal();
  }

  public addLoot(gold: number, souls: number): void {
    this.gold += Math.max(0, Math.round(gold));
    this.souls += Math.max(0, Math.round(souls));
  }

  public incrementCombo(): void {
    this.comboCount += 1;
    this.hitComboDecayTimer = HIT_COMBO_DECAY;
  }

  public getAttackHitbox(): {
    x: number;
    y: number;
    width: number;
    height: number;
    damage: number;
    comboStep: number;
  } | null {
    if (!this.isAttacking) return null;
    const spec = ATTACK_COMBO[this.comboStep];
    if (this.attackElapsed < spec.activeStart || this.attackElapsed > spec.activeEnd) {
      return null;
    }

    const reachOffset = this.facing * (spec.width * 0.48 + 6);
    return {
      x: this.sprite.x + reachOffset,
      y: this.sprite.y - 2,
      width: spec.width,
      height: spec.height,
      damage: Math.round(spec.baseDamage * this.damageMultiplier),
      comboStep: this.comboStep,
    };
  }

  public getChakrams(): Phaser.Physics.Arcade.Group {
    return this.chakrams;
  }

  public update(dtSec: number, input: InputActions, touchingWallDir: -1 | 0 | 1): void {
    if (this.isDead) return;

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const onFloor = body.blocked.down || body.touching.down;

    // Tick timers
    this.rollCooldownTimer = Math.max(0, this.rollCooldownTimer - dtSec);
    this.chakramCooldownTimer = Math.max(0, this.chakramCooldownTimer - dtSec);
    this.hurtInvulnTimer = Math.max(0, this.hurtInvulnTimer - dtSec);
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dtSec);
    this.wallJumpLockTimer = Math.max(0, this.wallJumpLockTimer - dtSec);

    if (this.hitComboDecayTimer > 0) {
      this.hitComboDecayTimer -= dtSec;
      if (this.hitComboDecayTimer <= 0) {
        this.comboCount = 0;
      }
    }

    if (this.comboWindowTimer > 0) {
      this.comboWindowTimer -= dtSec;
      if (this.comboWindowTimer <= 0 && !this.isAttacking) {
        this.nextComboStep = 0;
      }
    }

    // Coyote time & air jump reset + track safe ground position for pitfall respawn
    if (onFloor) {
      this.coyoteTimer = COYOTE_TIME;
      this.airJumpsLeft = 1;
      if (this.sprite.y < 780) {
        this.lastSafePos = { x: this.sprite.x, y: this.sprite.y };
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dtSec);
    }

    // Jump buffer
    if (input.jumpPressed) {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dtSec);
    }

    // Amrit Flask heal
    if (input.healPressed && this.flasks > 0 && this.hp < this.maxHp && !this.isRolling) {
      this.flasks -= 1;
      const healAmount = Math.round(this.maxHp * 0.45);
      this.hp = Math.min(this.maxHp, this.hp + healAmount);
      this.combat.spawnDamageText(this.sprite.x, this.sprite.y - 26, healAmount, false, true);
      this.spawnLeafBurst(0x34d399, 8);
      Sound.playHeal();
    }

    // Dodge-Roll trigger (can cancel attack recovery)
    if (input.rollPressed && !this.isRolling && this.rollCooldownTimer <= 0) {
      this.startRoll(input, body);
    }

    // Chakram throw
    if (input.chakramPressed && this.chakramCooldownTimer <= 0 && !this.isRolling) {
      this.throwChakram();
    }

    // Melee attack input & buffering
    if (input.attackPressed && !this.isRolling) {
      if (!this.isAttacking) {
        this.startAttack(body);
      } else if (this.attackElapsed > ATTACK_COMBO[this.comboStep].duration * 0.45) {
        this.attackBuffered = true;
      }
    }

    // State updates
    if (this.isRolling) {
      this.updateRoll(dtSec, body);
    } else {
      if (this.isAttacking) {
        this.updateAttack(dtSec, body);
      }
      this.updateMovement(dtSec, input, body, onFloor, touchingWallDir);
    }

    this.updateChakrams(dtSec);
    this.updateVisuals(dtSec, body, onFloor);
  }

  private startRoll(input: InputActions, body: Phaser.Physics.Arcade.Body): void {
    if (input.left && !input.right) this.facing = -1;
    else if (input.right && !input.left) this.facing = 1;

    this.isRolling = true;
    this.rollElapsed = 0;
    this.afterimageTimer = 0;
    this.isAttacking = false;
    this.attackBuffered = false;

    body.setVelocityX(this.facing * ROLL_SPEED);
    if (body.velocity.y > 0) {
      body.setVelocityY(body.velocity.y * 0.4);
    }
    Sound.playRoll();
  }

  private updateRoll(dtSec: number, body: Phaser.Physics.Arcade.Body): void {
    this.rollElapsed += dtSec;
    this.afterimageTimer -= dtSec;

    body.setVelocityX(this.facing * ROLL_SPEED);

    if (this.afterimageTimer <= 0) {
      this.afterimageTimer = 0.042;
      this.spawnAfterimage();
    }

    if (this.rollElapsed >= ROLL_DURATION) {
      this.isRolling = false;
      this.rollCooldownTimer = ROLL_COOLDOWN;
      body.setVelocityX(this.facing * MOVE_SPEED * 0.65);
    }
  }

  private startAttack(body: Phaser.Physics.Arcade.Body): void {
    this.comboStep = this.nextComboStep;
    this.nextComboStep = (this.comboStep + 1) % ATTACK_COMBO.length;
    this.isAttacking = true;
    this.attackElapsed = 0;
    this.attackBuffered = false;
    this.comboWindowTimer = COMBO_RESET_TIME;

    const spec = ATTACK_COMBO[this.comboStep];
    body.setVelocityX(this.facing * spec.forwardSpeed);

    this.combat.spawnSlashArc(this.sprite.x, this.sprite.y - 4, this.facing, this.comboStep);
    Sound.playSlash(this.comboStep);
  }

  private updateAttack(dtSec: number, body: Phaser.Physics.Arcade.Body): void {
    this.attackElapsed += dtSec;
    const spec = ATTACK_COMBO[this.comboStep];

    // Gentle forward friction during swing
    const vx = body.velocity.x;
    const drag = 900 * dtSec;
    if (Math.abs(vx) > drag) {
      body.setVelocityX(vx - Math.sign(vx) * drag);
    }

    if (this.attackElapsed >= spec.duration) {
      this.isAttacking = false;
      this.comboWindowTimer = COMBO_RESET_TIME;
      if (this.attackBuffered) {
        this.startAttack(body);
      }
    }
  }

  private updateMovement(
    dtSec: number,
    input: InputActions,
    body: Phaser.Physics.Arcade.Body,
    onFloor: boolean,
    touchingWallDir: -1 | 0 | 1
  ): void {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);

    if (!this.isAttacking && this.wallJumpLockTimer <= 0) {
      if (moveDir !== 0) {
        this.facing = moveDir as 1 | -1;
      }

      const targetVx = moveDir * MOVE_SPEED;
      const accel = onFloor
        ? moveDir !== 0
          ? GROUND_ACCEL
          : GROUND_DECEL
        : moveDir !== 0
          ? AIR_ACCEL
          : AIR_DECEL;

      const delta = targetVx - body.velocity.x;
      const maxStep = accel * dtSec;
      if (Math.abs(delta) <= maxStep) {
        body.setVelocityX(targetVx);
      } else {
        body.setVelocityX(body.velocity.x + Math.sign(delta) * maxStep);
      }
    }

    // Wall-slide damping
    const wallSliding = !onFloor && touchingWallDir !== 0 && body.velocity.y > 0;
    if (wallSliding && body.velocity.y > WALL_SLIDE_MAX_FALL) {
      body.setVelocityY(WALL_SLIDE_MAX_FALL);
    }

    // Jump execution (ground/coyote -> wall-jump -> double jump)
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        body.setVelocityY(JUMP_VELOCITY);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.spawnLeafBurst(0xd97706, 5);
        Sound.playJump();
      } else if (!onFloor && touchingWallDir !== 0) {
        const pushDir = -touchingWallDir as 1 | -1;
        this.facing = pushDir;
        body.setVelocity(pushDir * WALL_JUMP_VX, WALL_JUMP_VY);
        this.wallJumpLockTimer = 0.13;
        this.airJumpsLeft = 1;
        this.jumpBufferTimer = 0;
        this.spawnLeafBurst(0xe2e8f0, 6);
        Sound.playJump();
      } else if (this.airJumpsLeft > 0) {
        this.airJumpsLeft -= 1;
        body.setVelocityY(DOUBLE_JUMP_VELOCITY);
        this.jumpBufferTimer = 0;
        this.spawnLeafBurst(0xf59e0b, 7);
        Sound.playJump();
      }
    }

    // Variable jump height (delta-timed upward cut when jump released early)
    if (!input.jumpHeld && body.velocity.y < -150) {
      body.setVelocityY(body.velocity.y + 1450 * dtSec);
    }
  }

  private throwChakram(): void {
    this.chakramCooldownTimer = this.hasFrostLotus ? 1.2 : CHAKRAM_COOLDOWN;
    const proj = this.chakrams.get(
      this.sprite.x + this.facing * 18,
      this.sprite.y - 4,
      'chakram'
    ) as Phaser.Physics.Arcade.Sprite | null;

    if (!proj) return;

    proj.setActive(true).setVisible(true).setDepth(30);
    if (this.hasFrostLotus) {
      proj.setTint(0x7dd3fc);
    } else {
      proj.clearTint();
    }
    const body = proj.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setAllowGravity(false);
    body.setVelocity(this.facing * CHAKRAM_SPEED, 0);
    proj.setAngularVelocity(920 * this.facing);
    proj.setData('lifetime', CHAKRAM_LIFETIME);
    proj.setData('bouncesLeft', this.hasFrostLotus ? 2 : 1);
    const baseChakramDmg = this.hasFrostLotus ? 36 : 24;
    proj.setData('damage', Math.round(baseChakramDmg * this.damageMultiplier));
    proj.setData('hitSet', new Set<object>());

    Sound.playChakram();
  }

  private updateChakrams(dtSec: number): void {
    const children = this.chakrams.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const proj of children) {
      if (!proj.active) continue;
      const life = ((proj.getData('lifetime') as number | undefined) ?? 0) - dtSec;
      proj.setData('lifetime', life);

      const body = proj.body as Phaser.Physics.Arcade.Body;
      if (body && (body.blocked.left || body.blocked.right)) {
        const bounces = (proj.getData('bouncesLeft') as number | undefined) ?? 0;
        if (bounces > 0) {
          proj.setData('bouncesLeft', bounces - 1);
          body.setVelocityX(-body.velocity.x * 0.85);
        } else {
          proj.destroy();
          continue;
        }
      }

      if (life <= 0) {
        proj.destroy();
      }
    }
  }

  private updateVisuals(
    dtSec: number,
    body: Phaser.Physics.Arcade.Body,
    onFloor: boolean
  ): void {
    this.sprite.setFlipX(this.facing === -1);

    // Hit flash & i-frame flicker
    if (this.hitFlashTimer > 0) {
      this.sprite.setTint(0xff4d6d);
    } else {
      this.sprite.clearTint();
    }

    if (this.hurtInvulnTimer > 0 && !this.isRolling) {
      const flicker = Math.floor(this.hurtInvulnTimer * 18) % 2 === 0;
      this.sprite.setAlpha(flicker ? 0.45 : 0.95);
    } else {
      this.sprite.setAlpha(1);
    }

    // Texture selection
    if (this.isRolling) {
      this.setTextureIfExists('player_roll');
      return;
    }

    if (this.isAttacking) {
      this.setTextureIfExists(`player_attack_${this.comboStep}`);
      return;
    }

    if (!onFloor) {
      this.setTextureIfExists(body.velocity.y < 0 ? 'player_jump' : 'player_fall');
      return;
    }

    this.animTimer += dtSec;
    if (Math.abs(body.velocity.x) > 25) {
      if (this.animTimer >= 0.095) {
        this.animTimer = 0;
        this.animFrame = (this.animFrame + 1) % 4;
      }
      this.setTextureIfExists(`player_run_${this.animFrame}`);
    } else {
      if (this.animTimer >= 0.34) {
        this.animTimer = 0;
        this.animFrame = (this.animFrame + 1) % 2;
      }
      this.setTextureIfExists(`player_idle_${this.animFrame}`);
    }
  }

  private setTextureIfExists(key: string): void {
    if (this.sprite.texture.key !== key && this.scene.textures.exists(key)) {
      this.sprite.setTexture(key);
    }
  }

  private spawnAfterimage(): void {
    const texKey = this.scene.textures.exists('player_roll')
      ? 'player_roll'
      : this.sprite.texture.key;
    const ghost = this.scene.add
      .image(this.sprite.x, this.sprite.y, texKey)
      .setDepth(24)
      .setFlipX(this.facing === -1)
      .setAlpha(0.52)
      .setTint(this.rollElapsed < ROLL_IFRAME_DURATION ? 0xf97316 : 0xe11d48);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scaleX: 0.92,
      scaleY: 0.92,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: () => {
        ghost.destroy();
      },
    });
  }

  private spawnLeafBurst(tint: number, count: number): void {
    const key = this.scene.textures.exists('particle_leaf')
      ? 'particle_leaf'
      : 'particle_spark';
    if (!this.scene.textures.exists(key)) return;

    for (let i = 0; i < count; i++) {
      const p = this.scene.add
        .image(this.sprite.x + Phaser.Math.Between(-10, 10), this.sprite.y + 12, key)
        .setDepth(26)
        .setTint(tint)
        .setScale(Phaser.Math.FloatBetween(0.75, 1.2));

      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-28, 28),
        y: p.y + Phaser.Math.Between(6, 22),
        alpha: 0,
        angle: Phaser.Math.Between(-140, 140),
        duration: Phaser.Math.Between(220, 340),
        ease: 'Quad.easeOut',
        onComplete: () => {
          p.destroy();
        },
      });
    }
  }
}
