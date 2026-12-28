import type { LevelData } from '../../types/game';

/**
 * Stage 2: Lidder Frozen Bridge
 * Wide river gorge crossed by staggered cedar rope bridges, an optional upper timber
 * catwalk, and a lower ice-spike underpass, ending at the Bridge Gatekeeper.
 */
export function buildLevel2(): LevelData {
  const worldWidth = 3890;
  const exitGateX = 3740;

  return {
    stageNumber: 2,
    stageName: 'Lidder Frozen Bridge',
    theme: {
      bgKey: 'bg_kashmir_gorge',
      bgTint: 0x9ec5e8,
      scrimTop: 0x081020,
      scrimBottom: 0x0b1628,
      scrimAlphaTop: 0.28,
      scrimAlphaBottom: 0.48,
      mistTint: 0x9ec5e8,
      snowCount: 22,
      snowWindX: -18,
      snowTint: 0xbae6fd,
      threeFogColor: 0x081626,
      threeMountainColor: 0x1b3a54,
      threeAccentColor: 0x38bdf8,
      threeParticleMode: 'shards',
    },
    worldWidth,
    worldHeight: 950,
    spawn: { x: 160, y: 700 },
    bossTriggerX: worldWidth + 500,
    exitGateX,
    platforms: [
      // West bridgehead
      { x: 0, y: 760, width: 640, height: 190, kind: 'stone' },
      { x: 420, y: 620, width: 180, height: 32, kind: 'timber' },

      // First suspension span & upper timber catwalk
      { x: 810, y: 720, width: 280, height: 20, kind: 'bridge' },
      { x: 860, y: 535, width: 210, height: 32, kind: 'timber' },
      { x: 1265, y: 675, width: 290, height: 20, kind: 'bridge' },
      { x: 1215, y: 495, width: 280, height: 32, kind: 'timber' },

      // Central gorge pier
      { x: 1730, y: 760, width: 420, height: 190, kind: 'stone' },

      // Split gorge: lower ice-spike underpass
      { x: 2290, y: 810, width: 340, height: 140, kind: 'stone' },
      { x: 2785, y: 800, width: 350, height: 150, kind: 'stone' },

      // Split gorge: staggered upper suspension bridges & east catwalk
      { x: 2295, y: 645, width: 250, height: 20, kind: 'bridge' },
      { x: 2460, y: 460, width: 240, height: 32, kind: 'timber' },
      { x: 2710, y: 590, width: 260, height: 20, kind: 'bridge' },
      { x: 3100, y: 665, width: 130, height: 20, kind: 'bridge' },

      // Eastern gate pier
      { x: 3290, y: 760, width: 600, height: 190, kind: 'stone' },
    ],
    walls: [
      { x: 0, y: 180, width: 48, height: 580 },
      { x: 3842, y: 180, width: 48, height: 580 },
    ],
    hazards: [
      // Ice-spike strips along the lower underpass ledges
      { x: 2410, y: 786, width: 96, height: 24 },
      { x: 2820, y: 776, width: 88, height: 24 },
    ],
    decor: [
      { x: 120, y: 760, kind: 'shrine' },
      { x: 240, y: 760, kind: 'lantern' },
      { x: 340, y: 760, kind: 'chinar' },
      { x: 460, y: 760, kind: 'milestone', label: 'Lvl 2/10 • Lidder Frozen Bridge' },
      { x: 840, y: 720, kind: 'lantern' },
      { x: 1240, y: 495, kind: 'banner' },
      { x: 1465, y: 495, kind: 'lantern' },
      { x: 1520, y: 675, kind: 'lantern' },
      { x: 1810, y: 760, kind: 'chinar' },
      { x: 1940, y: 760, kind: 'milestone', label: 'Lidder Underpass • Ice Spikes' },
      { x: 2325, y: 645, kind: 'lantern' },
      { x: 2580, y: 460, kind: 'banner' },
      { x: 2940, y: 590, kind: 'lantern' },
      { x: 3380, y: 760, kind: 'banner' },
      { x: 3670, y: 760, kind: 'lantern' },
      { x: exitGateX, y: 760, kind: 'shrine', label: 'Stage 2 Gate' },
    ],
    enemies: [
      { x: 520, y: 700, kind: 'sepoy', patrolMinX: 400, patrolMaxX: 605, customTexture: 'enemy_lvl2' },
      { x: 950, y: 660, kind: 'sepoy', patrolMinX: 845, patrolMaxX: 1055, customTexture: 'enemy_lvl2' },
      { x: 1410, y: 615, kind: 'archer', patrolMinX: 1300, patrolMaxX: 1520 },
      { x: 1355, y: 435, kind: 'archer', patrolMinX: 1250, patrolMaxX: 1460 },
      { x: 1980, y: 700, kind: 'sepoy', patrolMinX: 1770, patrolMaxX: 2110, customTexture: 'enemy_lvl2' },
      { x: 3020, y: 740, kind: 'sepoy', patrolMinX: 2940, patrolMaxX: 3100, customTexture: 'enemy_lvl2' },
      { x: 2420, y: 585, kind: 'sepoy', patrolMinX: 2330, patrolMaxX: 2510, customTexture: 'enemy_lvl2' },
      { x: 2840, y: 530, kind: 'archer', patrolMinX: 2745, patrolMaxX: 2935 },
      { x: 3530, y: 695, kind: 'brute', patrolMinX: 3330, patrolMaxX: 3700, isCaptain: true, customTexture: 'enemy_lvl2' },
    ],
  };
}
