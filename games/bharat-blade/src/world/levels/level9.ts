import type { LevelData } from '../../types/game';

export function buildLevel9(): LevelData {
  return {
    stageNumber: 9,
    stageName: 'Pir Panjal Ascent',
    theme: {
      bgKey: 'bg_kashmir_summit',
      bgTint: 0xe09f9f,
      scrimTop: 0x1c0b0e,
      scrimBottom: 0x12080b,
      scrimAlphaTop: 0.32,
      scrimAlphaBottom: 0.52,
      mistTint: 0xfca5a5,
      snowCount: 34,
      snowWindX: -38,
      snowTint: 0xfef2f2,
      threeFogColor: 0x1f090d,
      threeMountainColor: 0x47161e,
      threeAccentColor: 0xef4444,
      threeParticleMode: 'embers',
    },
    worldWidth: 5400,
    worldHeight: 950,
    spawn: { x: 160, y: 700 },
    bossTriggerX: 5900,
    exitGateX: 5230,
    platforms: [
      // Zone 1: Base Camp & Staggered Ice-Bridges
      { x: 0, y: 760, width: 520, height: 190, kind: 'stone' },
      { x: 680, y: 720, width: 150, height: 20, kind: 'bridge' },
      { x: 1000, y: 670, width: 160, height: 20, kind: 'bridge' },

      // Zone 2: Spike-Guarded Base & Ambush Timber Ledge
      { x: 1340, y: 760, width: 580, height: 190, kind: 'stone' },
      { x: 1460, y: 600, width: 260, height: 32, kind: 'timber' },

      // Zone 3: Mid-Level Wall-Kick Chimney (y: 760 -> 420)
      { x: 2080, y: 760, width: 420, height: 190, kind: 'stone' },
      { x: 2500, y: 420, width: 260, height: 32, kind: 'timber' },

      // Zone 4: High-Altitude Ice-Bridges & Spike-Guarded Timber Landings
      { x: 2940, y: 460, width: 150, height: 20, kind: 'bridge' },
      { x: 3270, y: 520, width: 400, height: 32, kind: 'timber' },
      { x: 3860, y: 620, width: 160, height: 20, kind: 'bridge' },
      { x: 4210, y: 680, width: 360, height: 32, kind: 'timber' },

      // Zone 5: Summit Gate & Brute Gatekeeper Arena
      { x: 4750, y: 760, width: 650, height: 190, kind: 'stone' },
      { x: 4910, y: 590, width: 220, height: 32, kind: 'timber' },
    ],
    walls: [
      { x: 0, y: 180, width: 48, height: 580 },
      // Wall-kick chimney: 172px inner gap (2264..2436)
      { x: 2200, y: 420, width: 64, height: 220 },
      { x: 2436, y: 420, width: 64, height: 340 },
      // Eastern summit boundary
      { x: 5352, y: 180, width: 48, height: 580 },
    ],
    hazards: [
      { x: 1500, y: 736, width: 84, height: 24 },
      { x: 3400, y: 496, width: 72, height: 24 },
      { x: 4340, y: 656, width: 72, height: 24 },
    ],
    decor: [
      { x: 100, y: 760, kind: 'shrine' },
      { x: 260, y: 760, kind: 'milestone', label: 'Pir Panjal Ascent' },
      { x: 420, y: 760, kind: 'banner' },
      { x: 755, y: 720, kind: 'lantern' },
      { x: 1410, y: 760, kind: 'banner' },
      { x: 1590, y: 600, kind: 'lantern' },
      { x: 1850, y: 760, kind: 'chinar' },
      { x: 2150, y: 760, kind: 'milestone', label: 'Ice Chimney' },
      { x: 2560, y: 420, kind: 'lantern' },
      { x: 3320, y: 520, kind: 'lantern' },
      { x: 4260, y: 680, kind: 'banner' },
      { x: 4830, y: 760, kind: 'banner' },
      { x: 5020, y: 590, kind: 'lantern' },
      { x: 5150, y: 760, kind: 'lantern' },
      { x: 5230, y: 760, kind: 'shrine', label: 'Stage 9 Gate' },
    ],
    enemies: [
      { x: 370, y: 695, kind: 'sepoy', patrolMinX: 250, patrolMaxX: 485 },
      { x: 1080, y: 610, kind: 'archer', patrolMinX: 1035, patrolMaxX: 1125 },
      { x: 1740, y: 695, kind: 'brute', patrolMinX: 1620, patrolMaxX: 1885, customTexture: 'enemy_lvl9' },
      { x: 1590, y: 540, kind: 'archer', patrolMinX: 1495, patrolMaxX: 1685 },
      { x: 2240, y: 695, kind: 'sepoy', patrolMinX: 2120, patrolMaxX: 2340 },
      { x: 2640, y: 360, kind: 'archer', patrolMinX: 2535, patrolMaxX: 2725 },
      { x: 3570, y: 455, kind: 'sepoy', patrolMinX: 3505, patrolMaxX: 3635 },
      { x: 3940, y: 560, kind: 'archer', patrolMinX: 3895, patrolMaxX: 3985 },
      { x: 4490, y: 615, kind: 'brute', patrolMinX: 4445, patrolMaxX: 4535, customTexture: 'enemy_lvl9' },
      { x: 5020, y: 530, kind: 'archer', patrolMinX: 4945, patrolMaxX: 5095 },
      { x: 5020, y: 690, kind: 'brute', patrolMinX: 4810, patrolMaxX: 5190, isCaptain: true, customTexture: 'enemy_lvl9' },
    ],
  };
}
