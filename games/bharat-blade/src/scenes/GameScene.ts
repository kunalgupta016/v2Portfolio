import Phaser from 'phaser';
import { generateGameTextures } from '../art/TextureGenerator';
import { Sound } from '../audio/SoundEngine';
import { EnemyManager } from '../entities/Enemy';
import { Player } from '../entities/Player';
import { CrazyGames } from '../sdk/CrazyGamesSDK';
import { CombatSystem } from '../systems/CombatSystem';
import type { GamePhaseState, InputActions, LevelData, RunSummary, SaveData } from '../types/game';
import { UIManager } from '../ui/UIManager';
import { KashmirBackground } from '../world/KashmirBackground';
import { buildKashmirLevel } from '../world/KashmirLevel';
import { ThreeKashmirBackdrop } from '../world/ThreeKashmirBackdrop';

export class GameScene extends Phaser.Scene {
  private ui!: UIManager;
  private saveData: SaveData = CrazyGames.loadSave();
  private phase: GamePhaseState = 'title';

  private background!: KashmirBackground;
  private combat!: CombatSystem;
  private player!: Player;
  private enemyManager!: EnemyManager;
  private levelData!: LevelData;

  private solidGroup!: Phaser.Physics.Arcade.StaticGroup;
  private wallGroup!: Phaser.Physics.Arcade.StaticGroup;
  private hazardGroup!: Phaser.Physics.Arcade.StaticGroup;

  // Input keys
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    z: Phaser.Input.Keyboard.Key;
    k: Phaser.Input.Keyboard.Key;
    l: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    u: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    h: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
  };

  private pointerAttackQueued = false;
  private pointerChakramQueued = false;
  private runTimeSec = 0;
  private currentStage = 1;
  private totalKills = 0;
  private stageTransitioning = false;
  private gateAura: Phaser.GameObjects.Arc | null = null;
  private exitGateY = 705;
  private revivedOnce = false;
  private hazardCooldown = 0;
  private victoryTriggered = false;
  private summaryShown = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    this.load.image('bg_kashmir_art', './assets/kashmir-bg.jpg');
    this.load.image('bg_kashmir_gorge', './assets/kashmir-gorge-bg.jpg');
    this.load.image('bg_kashmir_summit', './assets/kashmir-summit-bg.jpg');
  }

  create(): void {
    generateGameTextures(this);

    this.saveData = CrazyGames.loadSave();
    void CrazyGames.init((muted) => {
      Sound.setMuted(muted);
      this.ui?.setMuted(muted);
    });

    const uiRoot = document.getElementById('ui-layer');
    if (!uiRoot) {
      throw new Error('Missing #ui-layer container');
    }

    this.ui = new UIManager(uiRoot, {
      onStartGame: (stage?: number) => this.startNewRun(stage ?? 1),
      onPause: () => this.pauseGame(),
      onResume: () => this.resumeGame(),
      onRestart: () => {
        const retryStage = this.phase === 'victory' ? 1 : this.currentStage;
        void CrazyGames.requestMidgameAd((paused) => this.handleAdAudioPause(paused)).then(() => {
          this.startNewRun(retryStage);
        });
      },
      onOpenMap: () => {
        this.phase = 'levels';
        this.physics.world.pause();
        CrazyGames.gameplayStop();
        this.ui.setPhase('levels', this.saveData);
      },
      onToggleMute: () => {
        const next = !Sound.isMuted();
        Sound.setMuted(next);
        this.ui.setMuted(next);
      },
      onUpgradeHp: () => this.purchaseHpUpgrade(),
      onUpgradeDamage: () => this.purchaseDamageUpgrade(),
      onReviveWithAd: () => this.handleRewardedRevive(),
      onDoubleSoulsWithAd: () => this.handleRewardedDoubleSouls(),
      onMarkStorySeen: () => {
        if (!this.saveData.storySeen) {
          this.saveData.storySeen = true;
          CrazyGames.writeSave(this.saveData);
        }
      },
    });

    this.setupKeyboard();
    this.setupPointer();
    this.buildWorld();

    // Pause physics until player enters gameplay; first-time visitors see Chronicle Story immediately
    this.physics.world.pause();
    const initialPhase = this.saveData.storySeen ? 'title' : 'chronicle';
    this.phase = initialPhase;
    this.ui.setPhase(initialPhase, this.saveData);
    this.ui.setMuted(Sound.isMuted());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.background?.destroy();
      this.ui?.destroy();
    });
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keys = {
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      j: kb.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      z: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      k: kb.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      l: kb.addKey(Phaser.Input.Keyboard.KeyCodes.L),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      u: kb.addKey(Phaser.Input.Keyboard.KeyCodes.U),
      x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      h: kb.addKey(Phaser.Input.Keyboard.KeyCodes.H),
      q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
      p: kb.addKey(Phaser.Input.Keyboard.KeyCodes.P),
    };
  }

  private setupPointer(): void {
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'playing') return;
      // Ignore clicks on DOM UI buttons
      const target = pointer.event.target as HTMLElement | null;
      if (target && target.closest('#ui-layer button, #ui-layer .touch-btn')) return;

      if (pointer.rightButtonDown()) {
        this.pointerChakramQueued = true;
      } else {
        this.pointerAttackQueued = true;
      }
    });
  }

  private buildWorld(stage = 1): void {
    this.levelData = buildKashmirLevel(stage);
    this.physics.world.setBounds(0, 0, this.levelData.worldWidth, this.levelData.worldHeight + 120);

    this.background = new KashmirBackground(this, this.levelData.theme);
    ThreeKashmirBackdrop.getOrCreate()?.setTheme(this.levelData.theme);
    this.combat = new CombatSystem(this);

    this.solidGroup = this.physics.add.staticGroup();
    this.wallGroup = this.physics.add.staticGroup();
    this.hazardGroup = this.physics.add.staticGroup();
    this.gateAura = null;

    // Render platforms using tiled sprites + invisible static physics bodies
    for (const p of this.levelData.platforms) {
      const texKey =
        p.kind === 'stone' ? 'tile_stone' : p.kind === 'timber' ? 'tile_timber' : 'tile_bridge';
      const tile = this.add.tileSprite(p.x + p.width / 2, p.y + p.height / 2, p.width, p.height, texKey);
      tile.setDepth(5);

      const collider = this.add.rectangle(p.x + p.width / 2, p.y + p.height / 2, p.width, p.height);
      this.physics.add.existing(collider, true);
      this.solidGroup.add(collider);
    }

    // Render vertical wall-jump walls
    for (const w of this.levelData.walls) {
      const tile = this.add.tileSprite(w.x + w.width / 2, w.y + w.height / 2, w.width, w.height, 'tile_wall');
      tile.setDepth(6);

      const collider = this.add.rectangle(w.x + w.width / 2, w.y + w.height / 2, w.width, w.height);
      this.physics.add.existing(collider, true);
      this.wallGroup.add(collider);
    }

    // Render ice-spike hazards
    for (const h of this.levelData.hazards) {
      const tile = this.add.tileSprite(h.x + h.width / 2, h.y + h.height / 2, h.width, h.height, 'hazard_spikes');
      tile.setDepth(7);

      const collider = this.add.rectangle(h.x + h.width / 2, h.y + h.height / 2 + 4, h.width - 6, h.height - 6);
      this.physics.add.existing(collider, true);
      this.hazardGroup.add(collider);
    }

    // Render Kashmiri decor (Shrines, Chinar trees, Lanterns, Banners, Milestones)
    for (const d of this.levelData.decor) {
      const texMap: Record<typeof d.kind, string> = {
        shrine: 'decor_shrine',
        lantern: 'decor_lantern',
        chinar: 'decor_chinar',
        banner: 'decor_banner',
        milestone: 'decor_milestone',
      };
      const img = this.add.image(d.x, d.y, texMap[d.kind]).setOrigin(0.5, 1).setDepth(3);
      if (d.kind === 'lantern') {
        img.setDepth(8);
        const glow = this.add.circle(d.x, d.y - 20, 26, 0xf59e0b, 0.14).setDepth(7);
        this.tweens.add({
          targets: glow,
          alpha: 0.24,
          scale: 1.15,
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
      if (d.label) {
        this.add
          .text(d.x, d.y - img.height - 10, d.label, {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#f5d996',
            stroke: '#120d16',
            strokeThickness: 3,
          })
          .setOrigin(0.5, 1)
          .setDepth(9);
      }
    }

    // Create Player & EnemyManager
    this.player = new Player(
      this,
      this.levelData.spawn.x,
      this.levelData.spawn.y,
      this.combat,
      this.saveData.bonusMaxHpLevel,
      this.saveData.bonusDamageLevel,
      this.saveData.unlockedPowers ?? []
    );

    this.enemyManager = new EnemyManager(
      this,
      this.combat,
      this.levelData.enemies,
      this.levelData.bossTriggerX,
      this.currentStage,
      this.levelData.platforms
    );

    // Physics Colliders
    this.physics.add.collider(this.player.sprite, this.solidGroup);
    this.physics.add.collider(this.player.sprite, this.wallGroup);
    this.physics.add.collider(this.enemyManager.getEnemySprites(), this.solidGroup);
    this.physics.add.collider(this.enemyManager.getEnemySprites(), this.wallGroup);

    this.physics.add.overlap(this.player.sprite, this.hazardGroup, () => {
      if (this.phase !== 'playing' || this.hazardCooldown > 0) return;
      if (this.player.takeDamage(16, this.player.sprite.x)) {
        this.hazardCooldown = 0.6;
      }
    });

    // Camera setup
    const cam = this.cameras.main;
    cam.setZoom(1);
    cam.setBounds(0, 0, this.levelData.worldWidth, this.levelData.worldHeight);
    cam.startFollow(this.player.sprite, true, 0.12, 0.12);
    cam.setDeadzone(60, 40);

    // Eastern Shrine Exit Gate aura for Stages 1-9 (resolves exact platform height beneath exitGateX)
    if (this.levelData.exitGateX !== undefined) {
      const gx = this.levelData.exitGateX;
      const gatePlatforms = this.levelData.platforms.filter(
        (p) => gx >= p.x - 20 && gx <= p.x + p.width + 20
      );
      const gatePlatform = gatePlatforms.sort((a, b) => a.y - b.y)[0];
      const gateShrine = this.levelData.decor.find(
        (d) => d.kind === 'shrine' && Math.abs(d.x - gx) < 160
      );
      const groundY = gatePlatform?.y ?? gateShrine?.y ?? 760;
      this.exitGateY = groundY - 52;
      this.gateAura = this.add
        .circle(gx, groundY - 64, 46, 0x64748b, 0.24)
        .setDepth(4);
      this.tweens.add({
        targets: this.gateAura,
        scale: 1.18,
        duration: 950,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private startNewRun(startStage = 1): void {
    Sound.init();
    Sound.startAmbient();
    this.runTimeSec = 0;
    this.currentStage = Math.max(1, Math.min(10, Math.floor(startStage)));
    this.totalKills = 0;
    this.stageTransitioning = false;
    this.revivedOnce = false;
    this.hazardCooldown = 0;
    this.victoryTriggered = false;
    this.summaryShown = false;

    // Reset world entities cleanly by restarting the scene state
    this.children.removeAll(true);
    this.solidGroup?.clear(true, true);
    this.wallGroup?.clear(true, true);
    this.hazardGroup?.clear(true, true);

    this.buildWorld(this.currentStage);
    this.physics.world.resume();
    this.phase = 'playing';
    this.ui.setPhase('playing', this.saveData);
    CrazyGames.gameplayStart();
  }

  private advanceToNextStage(): void {
    this.stageTransitioning = true;
    this.totalKills += this.enemyManager.getKills();
    const prev = this.player.getStats();
    const carry = {
      hp: prev.hp,
      lives: prev.lives,
      flasks: prev.flasks,
      gold: prev.gold,
      souls: prev.souls,
    };

    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    Sound.playPickup();
    Sound.playHeal();

    const stageClearTitles = [
      'PAHALGAM SECURED!',
      'LIDDER GORGE CROSSED!',
      'ARU RAVINE CONQUERED!',
      'GULMARG RIDGE CLEARED!',
      'SONAMARG SHAFT ASCENDED!',
      'DAL CAUSEWAY RECLAIMED!',
      'BETAAB GORGE SURMOUNTED!',
      'YOUSMARG CITADEL BREACHED!',
      'PIR PANJAL SUMMIT REACHED!',
    ];
    const clearBanner = stageClearTitles[this.currentStage - 1] ?? `STAGE ${this.currentStage} CLEARED!`;

    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const pTex = this.textures.exists('particle_spark') ? 'particle_spark' : 'particle_leaf';
      const p = this.add
        .image(px, py - 12, pTex)
        .setDepth(85)
        .setTint(this.currentStage % 2 === 0 ? 0x38bdf8 : 0xf59e0b)
        .setScale(1.1);
      this.tweens.add({
        targets: p,
        x: px + Math.cos(ang) * 70,
        y: py - 12 + Math.sin(ang) * 70,
        alpha: 0,
        duration: 750,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }

    const clearedText = this.add
      .text(px, py - 72, `${clearBanner}\nENTERING LEVEL ${this.currentStage + 1}`, {
        fontFamily: 'Cinzel, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#120d16',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(90);

    this.tweens.add({
      targets: clearedText,
      y: py - 104,
      duration: 900,
      ease: 'Cubic.easeOut',
    });

    this.time.delayedCall(1000, () => {
      if (this.phase !== 'playing') return;
      this.currentStage += 1;
      this.saveData.highestUnlockedStage = Math.max(
        this.saveData.highestUnlockedStage || 1,
        this.currentStage
      );
      CrazyGames.writeSave(this.saveData);
      this.stageTransitioning = false;

      this.children.removeAll(true);
      this.solidGroup?.clear(true, true);
      this.wallGroup?.clear(true, true);
      this.hazardGroup?.clear(true, true);

      this.buildWorld(this.currentStage);
      this.player.restoreStageCarryover(carry);
    });
  }

  private pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.physics.world.pause();
    this.ui.setPhase('paused', this.saveData);
    CrazyGames.gameplayStop();
  }

  private resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.physics.world.resume();
    this.ui.setPhase('playing', this.saveData);
    CrazyGames.gameplayStart();
  }

  private handleAdAudioPause(paused: boolean): void {
    if (paused) {
      Sound.setMuted(true);
      this.physics.world.pause();
    } else {
      Sound.setMuted(false);
      this.ui.setMuted(false);
      if (this.phase === 'playing') {
        this.physics.world.resume();
      }
    }
  }

  private handleRewardedRevive(): void {
    if (this.revivedOnce || this.phase !== 'gameover') return;
    void CrazyGames.requestRewardedAd((paused) => this.handleAdAudioPause(paused)).then((ok) => {
      if (!ok) return;
      this.revivedOnce = true;
      this.summaryShown = false;
      this.player.revive();
      this.phase = 'playing';
      this.physics.world.resume();
      this.ui.setPhase('playing', this.saveData);
      CrazyGames.gameplayStart();
    });
  }

  private handleRewardedDoubleSouls(): void {
    const bonus = Math.max(10, this.player.getStats().souls);
    void CrazyGames.requestRewardedAd((paused) => this.handleAdAudioPause(paused)).then((ok) => {
      if (!ok) return;
      this.saveData.totalSouls += bonus;
      CrazyGames.writeSave(this.saveData);
      const summary = this.buildSummary(this.victoryTriggered);
      summary.souls *= 2;
      this.ui.showSummary(summary, this.saveData, this.victoryTriggered);
    });
  }

  private purchaseHpUpgrade(): void {
    const cost = (this.saveData.bonusMaxHpLevel + 1) * 25;
    if (this.saveData.totalSouls < cost) return;
    this.saveData.totalSouls -= cost;
    this.saveData.bonusMaxHpLevel += 1;
    CrazyGames.writeSave(this.saveData);
    Sound.playPickup();
    this.ui.refreshSave(this.saveData);
    if (this.phase === 'gameover' || this.phase === 'victory') {
      this.ui.showSummary(this.buildSummary(this.victoryTriggered), this.saveData, this.victoryTriggered);
    }
  }

  private purchaseDamageUpgrade(): void {
    const cost = (this.saveData.bonusDamageLevel + 1) * 30;
    if (this.saveData.totalSouls < cost) return;
    this.saveData.totalSouls -= cost;
    this.saveData.bonusDamageLevel += 1;
    CrazyGames.writeSave(this.saveData);
    Sound.playPickup();
    this.ui.refreshSave(this.saveData);
    if (this.phase === 'gameover' || this.phase === 'victory') {
      this.ui.showSummary(this.buildSummary(this.victoryTriggered), this.saveData, this.victoryTriggered);
    }
  }

  private buildSummary(bossDefeated: boolean): RunSummary {
    const stats = this.player.getStats();
    return {
      kills: this.totalKills + this.enemyManager.getKills(),
      gold: stats.gold,
      souls: stats.souls,
      timeSeconds: Math.floor(this.runTimeSec),
      bossDefeated,
      revivedOnce: this.revivedOnce,
      unlockedPower: bossDefeated
        ? {
            id: 'frost_lotus',
            name: 'Frost-Lotus Chakram',
            description: 'Chakram cooldown reduced by 33%, +50% Chakram damage & +1 extra wall bounce!',
          }
        : undefined,
    };
  }

  private endRun(isVictory: boolean): void {
    if (this.summaryShown) return;
    this.summaryShown = true;
    this.phase = isVictory ? 'victory' : 'gameover';
    this.physics.world.pause();
    CrazyGames.gameplayStop();

    const stats = this.player.getStats();
    this.saveData.totalSouls += stats.souls;
    this.saveData.bestSouls = Math.max(this.saveData.bestSouls, stats.souls);
    if (isVictory) {
      this.saveData.kashmirCleared = true;
      if (!this.saveData.unlockedPowers) {
        this.saveData.unlockedPowers = [];
      }
      if (!this.saveData.unlockedPowers.includes('frost_lotus')) {
        this.saveData.unlockedPowers.push('frost_lotus');
      }
      CrazyGames.happyTime();
    }
    CrazyGames.writeSave(this.saveData);

    this.ui.setPhase(this.phase, this.saveData);
    this.ui.showSummary(this.buildSummary(isVictory), this.saveData, isVictory);
  }

  private playLevelCompleteAnimation(): void {
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;

    this.cameras.main.zoomTo(1.12, 1100, 'Sine.easeOut');
    Sound.playHeal();
    Sound.playPickup();

    // Celebratory saffron-gold & glacial-cyan lotus burst around Veer
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const dist = 60 + (i % 3) * 42;
      const tex = this.textures.exists('particle_spark') ? 'particle_spark' : 'particle_leaf';
      const spark = this.add
        .image(px, py - 10, tex)
        .setDepth(80)
        .setScale(1.4)
        .setTint(i % 2 === 0 ? 0xf59e0b : 0x38bdf8);

      this.tweens.add({
        targets: spark,
        x: px + Math.cos(angle) * dist,
        y: py - 10 + Math.sin(angle) * dist - 20,
        alpha: 0,
        scale: 0.3,
        duration: 1200,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }

    const banner = this.add
      .text(px, py - 78, 'KASHMIR CLEARED!\n+ FROST-LOTUS POWER UNLOCKED', {
        fontFamily: 'Cinzel, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#120d16',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(90)
      .setScale(0.6)
      .setAlpha(0);

    this.tweens.add({
      targets: banner,
      y: py - 110,
      scale: 1,
      alpha: 1,
      duration: 650,
      ease: 'Back.easeOut',
    });
  }

  private gatherInput(): InputActions {
    const touch = this.ui.getTouchInput();

    const left =
      Boolean(this.cursors?.left.isDown || this.keys?.a.isDown || touch.left);
    const right =
      Boolean(this.cursors?.right.isDown || this.keys?.d.isDown || touch.right);

    const jumpHeld =
      Boolean(
        this.cursors?.up.isDown ||
          this.keys?.w.isDown ||
          this.keys?.space.isDown ||
          touch.jumpHeld
      );

    const jumpPressed =
      Boolean(
        (this.cursors && Phaser.Input.Keyboard.JustDown(this.cursors.up)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.w)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.space)) ||
          touch.jumpPressed
      );

    const rollPressed =
      Boolean(
        (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.shift)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.l)) ||
          touch.rollPressed
      );

    const attackPressed =
      Boolean(
        (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.j)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.z)) ||
          this.pointerAttackQueued ||
          touch.attackPressed
      );

    const chakramPressed =
      Boolean(
        (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.k)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.u)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.x)) ||
          this.pointerChakramQueued ||
          touch.chakramPressed
      );

    const healPressed =
      Boolean(
        (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.h)) ||
          (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.q)) ||
          touch.healPressed
      );

    this.pointerAttackQueued = false;
    this.pointerChakramQueued = false;

    return {
      left,
      right,
      jumpPressed,
      jumpHeld,
      rollPressed,
      attackPressed,
      chakramPressed,
      healPressed,
    };
  }

  update(_time: number, delta: number): void {
    const dtMs = Math.min(delta, 50);
    const dtSec = dtMs / 1000;

    // Pause toggle
    if (
      this.keys &&
      (Phaser.Input.Keyboard.JustDown(this.keys.esc) ||
        Phaser.Input.Keyboard.JustDown(this.keys.p))
    ) {
      if (this.phase === 'playing') {
        this.pauseGame();
        return;
      } else if (this.phase === 'paused') {
        this.resumeGame();
        return;
      }
    }

    // Always animate atmospheric Kashmir 2D + 3D Three.js parallax
    const cam = this.cameras.main;
    this.background.update(cam.scrollX, cam.scrollY, dtSec);
    ThreeKashmirBackdrop.getOrCreate()?.update(cam.scrollX, cam.scrollY, dtSec);

    if (this.phase !== 'playing') return;

    // Hitstop freeze for heavy combat impact
    if (this.combat.update(dtMs)) {
      return;
    }

    this.runTimeSec += dtSec;
    if (this.hazardCooldown > 0) {
      this.hazardCooldown = Math.max(0, this.hazardCooldown - dtSec);
    }

    const body = this.player.sprite.body as Phaser.Physics.Arcade.Body;
    const touchingWallDir: -1 | 0 | 1 = body.blocked.left
      ? -1
      : body.blocked.right
        ? 1
        : 0;

    const input = this.gatherInput();
    this.player.update(dtSec, input, touchingWallDir);
    this.enemyManager.update(dtSec, this.player);

    // Pitfall safety check (consumes 1 life & respawns at safe ground if lives remain)
    if (this.player.sprite.y > this.levelData.worldHeight + 40) {
      this.player.consumeLifeOrDie(true);
    }

    const enemiesLeft = this.enemyManager.getAliveCount();
    const gateOpen = !this.enemyManager.isStageCaptainAlive() && this.levelData.exitGateX !== undefined;

    if (this.gateAura) {
      this.gateAura.setFillStyle(gateOpen ? 0xf59e0b : 0x64748b, gateOpen ? 0.42 : 0.18);
    }

    const stats = this.player.getStats();
    stats.stage = this.currentStage;
    stats.maxStages = 10;
    stats.stageName = this.levelData.stageName;
    stats.enemiesRemaining = enemiesLeft;
    stats.gateOpen = gateOpen;

    this.ui.updateHud(stats);
    this.ui.updateBossHud(this.enemyManager.getBossHudState());

    if (stats.lives <= 0 && stats.hp <= 0) {
      this.endRun(false);
      return;
    }

    if (
      gateOpen &&
      !this.stageTransitioning &&
      this.levelData.exitGateX !== undefined &&
      Math.abs(this.player.sprite.x - this.levelData.exitGateX) < 68 &&
      Math.abs(this.player.sprite.y - this.exitGateY) < 115
    ) {
      this.advanceToNextStage();
      return;
    }

    if (this.currentStage === 10 && this.enemyManager.isBossDefeated() && !this.victoryTriggered) {
      this.victoryTriggered = true;
      this.playLevelCompleteAnimation();
      this.time.delayedCall(2100, () => {
        if (this.phase === 'playing') {
          this.endRun(true);
        }
      });
    }
  }
}
