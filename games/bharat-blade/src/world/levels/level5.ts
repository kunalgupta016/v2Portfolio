import type { LevelData } from '../../types/game';

export function buildLevel5(): LevelData {
  return {
    stageNumber: 5,
    stageName: 'Sonamarg Ice Shaft',
    theme: {
      bgKey: 'bg_kashmir_summit',
      bgTint: 0xaad4f5,
      scrimTop: 0x061428,
      scrimBottom: 0x0a162b,
      scrimAlphaTop: 0.26,
      scrimAlphaBottom: 0.48,
      mistTint: 0xbae6fd,
      snowCount: 30,
      snowWindX: -32,
      snowTint: 0xffffff,
      threeFogColor: 0x061428,
      threeMountainColor: 0x1c3f66,
      threeAccentColor: 0x67e8f9,
      threeParticleMode: 'shards',
    },
    worldWidth: 4320,
    worldHeight: 950,
    spawn: { x: 110, y: 700 },
    bossTriggerX: 4220,
    exitGateX: 4220,
    platforms: [
      // Snowy Forecourt
      { x: 0, y: 760, width: 640, height: 190, kind: 'stone' },
      { x: 800, y: 760, width: 520, height: 190, kind: 'stone' },
      { x: 920, y: 610, width: 220, height: 24, kind: 'timber' },

      // Tower I Base, Side Balcony, & Summit
      { x: 1320, y: 760, width: 520, height: 190, kind: 'stone' },
      { x: 1220, y: 470, width: 180, height: 24, kind: 'timber' },
      { x: 1644, y: 290, width: 320, height: 32, kind: 'stone' },

      // High Rope Bridge
      { x: 1964, y: 310, width: 320, height: 22, kind: 'bridge' },
      { x: 2420, y: 310, width: 260, height: 22, kind: 'bridge' },

      // Tower II Tiered Galleries (480 -> 630 -> 760)
      { x: 2680, y: 480, width: 460, height: 28, kind: 'stone' },
      { x: 2820, y: 630, width: 560, height: 28, kind: 'timber' },
      { x: 2740, y: 760, width: 760, height: 190, kind: 'stone' },

      // Gatekeeper's Court & Watch-Ledge
      { x: 3660, y: 760, width: 660, height: 190, kind: 'stone' },
      { x: 3740, y: 620, width: 180, height: 24, kind: 'timber' },
    ],
    walls: [
      // Tower I Twin Vertical Wall-Jump Shaft (180px inner gap)
      { x: 1400, y: 470, width: 64, height: 160 },
      { x: 1400, y: 200, width: 64, height: 140 },
      { x: 1644, y: 290, width: 64, height: 470 },
    ],
    hazards: [
      // Ice spikes in Tower II Lower Gallery
      { x: 3060, y: 744, width: 80, height: 16 },
    ],
    decor: [
      { x: 180, y: 760, kind: 'milestone', label: 'SONAMARG ICE SHAFT' },
      { x: 300, y: 760, kind: 'lantern' },
      { x: 470, y: 760, kind: 'chinar' },
      { x: 840, y: 760, kind: 'lantern' },
      { x: 1240, y: 760, kind: 'banner' },
      { x: 1270, y: 470, kind: 'lantern' },
      { x: 1740, y: 290, kind: 'shrine' },
      { x: 1920, y: 290, kind: 'lantern' },
      { x: 2640, y: 310, kind: 'banner' },
      { x: 2720, y: 480, kind: 'lantern' },
      { x: 3090, y: 480, kind: 'banner' },
      { x: 2860, y: 630, kind: 'lantern' },
      { x: 3340, y: 630, kind: 'lantern' },
      { x: 2790, y: 760, kind: 'chinar' },
      { x: 3440, y: 760, kind: 'banner' },
      { x: 3710, y: 760, kind: 'milestone', label: 'ICE GATE' },
      { x: 4150, y: 760, kind: 'banner' },
      { x: 4260, y: 760, kind: 'lantern' },
    ],
    enemies: [
      // Forecourt
      { x: 420, y: 760, kind: 'sepoy', patrolMinX: 300, patrolMaxX: 590 },
      { x: 1030, y: 610, kind: 'archer', patrolMinX: 960, patrolMaxX: 1100 },
      { x: 1080, y: 760, kind: 'sepoy', patrolMinX: 850, patrolMaxX: 1260 },

      // Tower I
      { x: 1550, y: 760, kind: 'sepoy', patrolMinX: 1500, patrolMaxX: 1600 },
      { x: 1290, y: 470, kind: 'archer', patrolMinX: 1260, patrolMaxX: 1360 },
      { x: 1860, y: 290, kind: 'sepoy', patrolMinX: 1780, patrolMaxX: 1925, customTexture: 'enemy_lvl5' },

      // High Rope Bridge
      { x: 2140, y: 310, kind: 'archer', patrolMinX: 2010, patrolMaxX: 2240 },
      { x: 2550, y: 310, kind: 'sepoy', patrolMinX: 2460, patrolMaxX: 2640, customTexture: 'enemy_lvl5' },

      // Tower II Tiered Galleries
      { x: 2900, y: 480, kind: 'brute', patrolMinX: 2740, patrolMaxX: 3080, customTexture: 'enemy_lvl5' },
      { x: 2960, y: 630, kind: 'sepoy', patrolMinX: 2860, patrolMaxX: 3100, customTexture: 'enemy_lvl5' },
      { x: 3260, y: 630, kind: 'archer', patrolMinX: 3160, patrolMaxX: 3340 },
      { x: 2900, y: 760, kind: 'sepoy', patrolMinX: 2790, patrolMaxX: 3020, customTexture: 'enemy_lvl5' },
      { x: 3320, y: 760, kind: 'archer', patrolMinX: 3180, patrolMaxX: 3450 },

      // Gatekeeper's Court
      { x: 3830, y: 620, kind: 'archer', patrolMinX: 3780, patrolMaxX: 3880 },
      { x: 4020, y: 760, kind: 'brute', patrolMinX: 3820, patrolMaxX: 4160, isCaptain: true, customTexture: 'enemy_lvl5' },
    ],
  };
}
