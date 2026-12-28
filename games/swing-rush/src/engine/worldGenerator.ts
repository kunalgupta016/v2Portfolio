import type { Anchor, AnchorKind, BoostRing, Bumper, Hazard, LevelDef, Pickup, Trampoline } from '../types/game';

export interface WorldEntities {
  anchors: Anchor[];
  hazards: Hazard[];
  bumpers: Bumper[];
  trampolines: Trampoline[];
  boostRings: BoostRing[];
  pickups: Pickup[];
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class WorldGenerator {
  private nextId = 1;
  private generatedUpToX = 0;
  private rng: () => number = Math.random;
  private activeLevel: LevelDef | null = null;

  private randRange(min: number, max: number): number {
    return min + this.rng() * (max - min);
  }

  private randInt(min: number, max: number): number {
    return Math.floor(this.randRange(min, max + 1));
  }

  reset(entities: WorldEntities, level: LevelDef | null = null): void {
    this.nextId = 1;
    this.activeLevel = level;
    this.rng = level ? createMulberry32(level.seed) : Math.random;

    entities.anchors.length = 0;
    entities.hazards.length = 0;
    entities.bumpers.length = 0;
    entities.trampolines.length = 0;
    entities.boostRings.length = 0;
    entities.pickups.length = 0;

    // Starting safe runway of anchors
    const startAnchors = [
      { x: 260, y: -160, kind: 'normal' as AnchorKind },
      { x: 560, y: -190, kind: 'boost' as AnchorKind },
      { x: 880, y: -140, kind: 'normal' as AnchorKind },
      { x: 1200, y: -200, kind: 'normal' as AnchorKind },
    ];

    for (const a of startAnchors) {
      entities.anchors.push(this.createAnchor(a.x, a.y, a.kind));
      this.spawnShardArc(entities, a.x, a.y + 110, 3);
    }

    // Starter boost ring & safety trampoline to teach momentum & recovery
    entities.boostRings.push({
      id: this.nextId++,
      x: 720,
      y: -40,
      radius: 44,
      angle: -0.2,
      triggered: false,
    });
    entities.trampolines.push({
      id: this.nextId++,
      x: 420,
      y: 350,
      width: 140,
      bounceFlash: 0,
    });

    this.generatedUpToX = 1350;
  }

  private createAnchor(x: number, y: number, kind: AnchorKind): Anchor {
    return {
      id: this.nextId++,
      x,
      y,
      baseY: y,
      radius: kind === 'boost' ? 16 : 13,
      kind,
      phase: this.randRange(0, Math.PI * 2),
      amp: kind === 'moving' ? this.randRange(45, 85) : 0,
      freq: kind === 'moving' ? this.randRange(1.6, 2.5) : 0,
      pulse: 0,
      usedCount: 0,
    };
  }

  private spawnShardArc(entities: WorldEntities, cx: number, cy: number, count: number): void {
    const spread = 52;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spread;
      entities.pickups.push({
        id: this.nextId++,
        kind: 'shard',
        x: cx + offset,
        y: cy + Math.sin((i / Math.max(1, count - 1)) * Math.PI) * -28,
        radius: 10,
        collected: false,
        bobPhase: this.randRange(0, Math.PI * 2),
      });
    }
  }

  ensureGenerated(entities: WorldEntities, playerX: number): void {
    const lookAhead = 2200;
    const maxLevelX = this.activeLevel ? this.activeLevel.targetDistance * 25 + 600 : Infinity;

    while (this.generatedUpToX < Math.min(playerX + lookAhead, maxLevelX)) {
      this.generateChunk(entities);
    }

    // Prune entities far behind the camera
    const pruneX = playerX - 900;
    entities.anchors = entities.anchors.filter((a) => a.x > pruneX);
    entities.hazards = entities.hazards.filter((h) => Math.max(h.x, h.x2) > pruneX);
    entities.bumpers = entities.bumpers.filter((b) => b.x > pruneX);
    entities.trampolines = entities.trampolines.filter((t) => t.x > pruneX);
    entities.boostRings = entities.boostRings.filter((r) => r.x > pruneX);
    entities.pickups = entities.pickups.filter((p) => !p.collected && p.x > pruneX);
  }

  private generateChunk(entities: WorldEntities): void {
    const lvl = this.activeLevel;
    const diff = lvl ? lvl.difficulty : Math.min(1, this.generatedUpToX / 18000);
    const finishX = lvl ? lvl.targetDistance * 25 : Infinity;

    const spacing = this.randRange(280, 360 + diff * 50);
    const ax = this.generatedUpToX + spacing;
    const ay = this.randRange(-250, 20);

    const allowMoving = lvl ? lvl.allowMoving : diff > 0.15;
    let kind: AnchorKind = 'normal';
    const roll = this.rng();
    if (roll < 0.22) {
      kind = 'boost';
    } else if (allowMoving && roll < 0.22 + diff * 0.25) {
      kind = 'moving';
    }

    entities.anchors.push(this.createAnchor(ax, ay, kind));

    // Shards along the natural swing arc below the anchor
    if (this.rng() < 0.74) {
      this.spawnShardArc(
        entities,
        ax + this.randRange(-20, 40),
        ay + this.randRange(125, 175),
        this.randInt(3, 5)
      );
    }

    // Occasional boost ring between anchors
    if (this.rng() < 0.34) {
      entities.boostRings.push({
        id: this.nextId++,
        x: ax + spacing * 0.48,
        y: this.randRange(-140, 140),
        radius: 42,
        angle: this.randRange(-0.45, 0.25),
        triggered: false,
      });
    }

    // Occasional kinetic bumper below to save low swings
    if (this.rng() < 0.36) {
      entities.bumpers.push({
        id: this.nextId++,
        x: ax + this.randRange(60, 170),
        y: this.randRange(130, 270),
        radius: this.randRange(24, 32),
        hitFlash: 0,
      });
    }

    // Kinetic Trampoline pads along the lower corridor to recover from stalls
    if (this.rng() < 0.58) {
      entities.trampolines.push({
        id: this.nextId++,
        x: ax + this.randRange(-40, spacing * 0.55),
        y: this.randRange(320, 385),
        width: this.randRange(115, 145),
        bounceFlash: 0,
      });
    }

    // Hazards (skip near the finish gate in Level mode so finish is always clean)
    const hx = ax + spacing * 0.5;
    const nearFinish = lvl && hx > finishX - 240;
    const allowedKinds: Array<'laser' | 'orb' | 'barrier'> = [];
    if (!lvl || lvl.allowLasers) allowedKinds.push('laser');
    if (!lvl || lvl.allowOrbs) allowedKinds.push('orb');
    if (!lvl || lvl.allowBarriers) allowedKinds.push('barrier');

    if (
      !nearFinish &&
      allowedKinds.length > 0 &&
      this.generatedUpToX > 1400 &&
      this.rng() < 0.35 + diff * 0.38
    ) {
      const picked = allowedKinds[Math.floor(this.rng() * allowedKinds.length)];

      if (picked === 'laser') {
        const isHigh = this.rng() < 0.5;
        const cy = isHigh ? this.randRange(-280, -170) : this.randRange(130, 250);
        const halfLen = this.randRange(55, 85 + diff * 25);
        const angle = this.randRange(-0.35, 0.35);
        entities.hazards.push({
          id: this.nextId++,
          kind: 'laser',
          x: hx - Math.cos(angle) * halfLen,
          y: cy - Math.sin(angle) * halfLen,
          x2: hx + Math.cos(angle) * halfLen,
          y2: cy + Math.sin(angle) * halfLen,
          radius: 8,
          angle,
          rotSpeed: diff > 0.35 && this.rng() < 0.45 ? this.randRange(-1.4, 1.4) : 0,
          active: true,
          broken: false,
          nearMissed: false,
        });
      } else if (picked === 'orb') {
        entities.hazards.push({
          id: this.nextId++,
          kind: 'orb',
          x: hx,
          y: this.randRange(-180, 220),
          x2: hx,
          y2: 0,
          radius: this.randRange(20, 28),
          angle: 0,
          rotSpeed: 0,
          active: true,
          broken: false,
          nearMissed: false,
        });
      } else {
        const cy = this.randRange(-80, 120);
        const halfH = 75;
        entities.hazards.push({
          id: this.nextId++,
          kind: 'barrier',
          x: hx,
          y: cy - halfH,
          x2: hx,
          y2: cy + halfH,
          radius: 14,
          angle: Math.PI / 2,
          rotSpeed: 0,
          active: true,
          broken: false,
          nearMissed: false,
        });
      }
    }

    // Rare utility pickups (Dash Cell / Shield Orb)
    const utilRoll = this.rng();
    if (utilRoll < 0.08) {
      entities.pickups.push({
        id: this.nextId++,
        kind: 'dash',
        x: ax + spacing * 0.4,
        y: this.randRange(-120, 120),
        radius: 14,
        collected: false,
        bobPhase: this.randRange(0, Math.PI * 2),
      });
    } else if (utilRoll < 0.12) {
      entities.pickups.push({
        id: this.nextId++,
        kind: 'shield',
        x: ax + spacing * 0.4,
        y: this.randRange(-140, 100),
        radius: 15,
        collected: false,
        bobPhase: this.randRange(0, Math.PI * 2),
      });
    }

    this.generatedUpToX = ax;
  }
}
