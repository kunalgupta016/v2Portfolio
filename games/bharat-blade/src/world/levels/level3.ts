import type { LevelData } from '../../types/game';

export function buildLevel3(): LevelData {
  return {
    stageNumber: 3,
    stageName: 'Aru Valley Ravine',
    theme: {
      bgKey: 'bg_kashmir_gorge',
      bgTint: 0xcab0dc,
      scrimTop: 0x140c1f,
      scrimBottom: 0x0e0a16,
      scrimAlphaTop: 0.3,
      scrimAlphaBottom: 0.5,
      mistTint: 0xcab8e6,
      snowCount: 24,
      snowWindX: -22,
      snowTint: 0xe0f2fe,
      threeFogColor: 0x160c24,
      threeMountainColor: 0x35224d,
      threeAccentColor: 0xc084fc,
      threeParticleMode: 'ash',
    },
    worldWidth: 3800,
    worldHeight: 950,
    spawn: { x: 160, y: 310 },
    bossTriggerX: 3600,
    exitGateX: 3710,
    platforms: [
      // High snowy mountain cliff (spawn)
      { x: 40, y: 370, width: 380, height: 580, kind: 'stone' },
      // Staggered cliffside descent ledges
      { x: 500, y: 450, width: 220, height: 28, kind: 'timber' },
      { x: 760, y: 370, width: 170, height: 26, kind: 'stone' },
      { x: 790, y: 550, width: 250, height: 28, kind: 'bridge' },
      { x: 1080, y: 650, width: 240, height: 28, kind: 'timber' },
      // Deep ravine floor (west, center, east)
      { x: 1320, y: 760, width: 520, height: 190, kind: 'stone' },
      { x: 1860, y: 640, width: 130, height: 26, kind: 'bridge' },
      { x: 2010, y: 760, width: 580, height: 190, kind: 'stone' },
      { x: 2180, y: 630, width: 190, height: 26, kind: 'timber' },
      { x: 2740, y: 760, width: 470, height: 190, kind: 'stone' },
      // Elevated eastern Shrine Gate platform (after twin-wall shaft)
      { x: 3212, y: 450, width: 588, height: 500, kind: 'stone' },
      { x: 3320, y: 320, width: 160, height: 24, kind: 'timber' },
    ],
    walls: [
      // Twin-wall shaft (164px horizontal gap between x: 2984 and x: 3148)
      // Left wall leaves 130px doorway underneath (y: 630..760) to enter the shaft
      { x: 2920, y: 340, width: 64, height: 290 },
      { x: 3148, y: 450, width: 64, height: 310 },
    ],
    hazards: [
      { x: 2220, y: 742, width: 110, height: 18 },
    ],
    decor: [
      { x: 110, y: 370, kind: 'milestone', label: 'Aru Cliff' },
      { x: 260, y: 370, kind: 'lantern' },
      { x: 350, y: 370, kind: 'banner' },
      { x: 830, y: 550, kind: 'lantern' },
      { x: 1380, y: 760, kind: 'chinar' },
      { x: 1620, y: 760, kind: 'lantern' },
      { x: 2060, y: 760, kind: 'banner' },
      { x: 2520, y: 760, kind: 'lantern' },
      { x: 2810, y: 760, kind: 'milestone', label: 'Twin-Wall Ascent' },
      { x: 2870, y: 760, kind: 'lantern' },
      { x: 3290, y: 450, kind: 'lantern' },
      { x: 3620, y: 450, kind: 'shrine' },
      { x: 3740, y: 450, kind: 'banner' },
    ],
    enemies: [
      { x: 610, y: 400, kind: 'sepoy', patrolMinX: 535, patrolMaxX: 685, customTexture: 'enemy_lvl3' },
      { x: 915, y: 500, kind: 'archer', patrolMinX: 825, patrolMaxX: 1005 },
      { x: 1200, y: 600, kind: 'sepoy', patrolMinX: 1115, patrolMaxX: 1285, customTexture: 'enemy_lvl3' },
      { x: 1460, y: 710, kind: 'sepoy', patrolMinX: 1355, patrolMaxX: 1600, customTexture: 'enemy_lvl3' },
      { x: 1700, y: 700, kind: 'brute', patrolMinX: 1580, patrolMaxX: 1805 },
      { x: 2100, y: 710, kind: 'sepoy', patrolMinX: 2045, patrolMaxX: 2190, customTexture: 'enemy_lvl3' },
      { x: 2275, y: 580, kind: 'archer', patrolMinX: 2215, patrolMaxX: 2335 },
      { x: 2460, y: 700, kind: 'brute', patrolMinX: 2360, patrolMaxX: 2555 },
      { x: 2840, y: 710, kind: 'sepoy', patrolMinX: 2775, patrolMaxX: 2910, customTexture: 'enemy_lvl3' },
      { x: 3400, y: 270, kind: 'archer', patrolMinX: 3355, patrolMaxX: 3445 },
      { x: 3500, y: 390, kind: 'brute', patrolMinX: 3250, patrolMaxX: 3680, isCaptain: true, customTexture: 'enemy_lvl3' },
    ],
  };
}
