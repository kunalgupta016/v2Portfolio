import type { LevelData } from '../../types/game';

/**
 * Stage 4: Gulmarg Pine Ridge
 * High-speed treetop stepping-stones and narrow snow-stone pillars suspended over
 * wide bottomless chasms, with Gurez Huntsmen sniping from flanking pine perches
 * and a Brute Gatekeeper defending the eastern ridge shrine.
 */
export function buildLevel4(): LevelData {
  const worldWidth = 4760;
  const exitGateX = 4600;

  return {
    stageNumber: 4,
    stageName: 'Gulmarg Pine Ridge',
    theme: {
      bgKey: 'bg_kashmir_gorge',
      bgTint: 0x9ed4c4,
      scrimTop: 0x051412,
      scrimBottom: 0x071a18,
      scrimAlphaTop: 0.28,
      scrimAlphaBottom: 0.46,
      mistTint: 0x6ee7b7,
      snowCount: 28,
      snowWindX: -30,
      snowTint: 0xd1fae5,
      threeSkyColor: 0x061614,
      threeFogColor: 0x071a18,
      threeMountainColor: 0x1a3d38,
      threeAccentColor: 0x34d399,
      threeParticleMode: 'snow',
    },
    worldWidth,
    worldHeight: 950,
    spawn: { x: 160, y: 700 },
    bossTriggerX: worldWidth + 500,
    exitGateX,
    platforms: [
      // Zone 1: Trailhead Pine Clearing
      { x: 0, y: 760, width: 560, height: 190, kind: 'stone' },

      // Zone 2: Ascending Snow-Stone Pillars & Suspended Pine Decks (gaps 170..190px)
      { x: 730, y: 680, width: 150, height: 270, kind: 'stone' },
      { x: 1065, y: 590, width: 220, height: 32, kind: 'timber' },
      { x: 1220, y: 440, width: 180, height: 32, kind: 'timber' }, // Flanking pine sniper perch
      { x: 1470, y: 630, width: 140, height: 320, kind: 'stone' },
      { x: 1800, y: 540, width: 240, height: 20, kind: 'bridge' },

      // Zone 3: Central Pine Canopy & Crossfire Perch (gap 195px)
      { x: 2235, y: 650, width: 320, height: 300, kind: 'stone' },
      { x: 2320, y: 470, width: 190, height: 32, kind: 'timber' }, // Flanking pine sniper perch

      // Zone 4: High-Speed Treetop Stepping-Stones (gaps 190..200px)
      { x: 2755, y: 580, width: 170, height: 32, kind: 'timber' },
      { x: 3115, y: 490, width: 140, height: 460, kind: 'stone' },
      { x: 3455, y: 520, width: 200, height: 20, kind: 'bridge' },
      { x: 3630, y: 380, width: 180, height: 32, kind: 'timber' }, // Flanking pine sniper perch
      { x: 3845, y: 630, width: 150, height: 320, kind: 'stone' },

      // Zone 5: Eastern Ridge & Gatekeeper Arena (gap 185px)
      { x: 4180, y: 720, width: 580, height: 230, kind: 'stone' },
      { x: 4240, y: 560, width: 180, height: 32, kind: 'timber' }, // Elevated ridge perch
    ],
    walls: [
      { x: 0, y: 180, width: 48, height: 580 },
      { x: worldWidth - 48, y: 180, width: 48, height: 540 },
    ],
    hazards: [
      { x: 2350, y: 626, width: 88, height: 24 },
    ],
    decor: [
      { x: 120, y: 760, kind: 'shrine' },
      { x: 250, y: 760, kind: 'chinar' },
      { x: 380, y: 760, kind: 'milestone', label: 'Lvl 4/10 • Gulmarg Pine Ridge' },
      { x: 500, y: 760, kind: 'lantern' },
      { x: 805, y: 680, kind: 'lantern' },
      { x: 1120, y: 590, kind: 'banner' },
      { x: 1310, y: 440, kind: 'lantern' },
      { x: 1540, y: 630, kind: 'lantern' },
      { x: 1920, y: 540, kind: 'banner' },
      { x: 2295, y: 650, kind: 'chinar' },
      { x: 2495, y: 650, kind: 'lantern' },
      { x: 2415, y: 470, kind: 'lantern' },
      { x: 2840, y: 580, kind: 'lantern' },
      { x: 3185, y: 490, kind: 'banner' },
      { x: 3555, y: 520, kind: 'lantern' },
      { x: 3720, y: 380, kind: 'lantern' },
      { x: 3920, y: 630, kind: 'banner' },
      { x: 4250, y: 720, kind: 'banner' },
      { x: 4330, y: 560, kind: 'lantern' },
      { x: 4520, y: 720, kind: 'lantern' },
      { x: exitGateX, y: 720, kind: 'shrine', label: 'Stage 4 Gate' },
    ],
    enemies: [
      // Trailhead vanguard
      { x: 420, y: 700, kind: 'sepoy', patrolMinX: 300, patrolMaxX: 520 },

      // West ridge pillars & flanking archer
      { x: 805, y: 620, kind: 'sepoy', patrolMinX: 765, patrolMaxX: 845 },
      { x: 1175, y: 530, kind: 'sepoy', patrolMinX: 1100, patrolMaxX: 1250 },
      { x: 1310, y: 380, kind: 'archer', patrolMinX: 1255, patrolMaxX: 1365, customTexture: 'enemy_lvl4' },
      { x: 1920, y: 480, kind: 'sepoy', patrolMinX: 1835, patrolMaxX: 2005 },

      // Central canopy brute & perched huntsman
      { x: 2475, y: 590, kind: 'brute', patrolMinX: 2445, patrolMaxX: 2520 },
      { x: 2415, y: 410, kind: 'archer', patrolMinX: 2355, patrolMaxX: 2475, customTexture: 'enemy_lvl4' },

      // East treetop stepping-stones
      { x: 3185, y: 430, kind: 'sepoy', patrolMinX: 3150, patrolMaxX: 3220 },
      { x: 3720, y: 320, kind: 'archer', patrolMinX: 3665, patrolMaxX: 3775, customTexture: 'enemy_lvl4' },
      { x: 3920, y: 570, kind: 'sepoy', patrolMinX: 3880, patrolMaxX: 3960 },

      // Eastern ridge sniper & Brute Gatekeeper
      { x: 4330, y: 500, kind: 'archer', patrolMinX: 4275, patrolMaxX: 4385, customTexture: 'enemy_lvl4' },
      { x: 4410, y: 655, kind: 'brute', patrolMinX: 4230, patrolMaxX: 4550, isCaptain: true, customTexture: 'enemy_lvl4' },
    ],
  };
}
