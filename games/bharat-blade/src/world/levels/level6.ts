import { LevelData } from '../../types/game';

export function buildLevel6(): LevelData {
  return {
    stageNumber: 6,
    stageName: 'Dal Lake Causeway',
    theme: {
      bgKey: 'bg_kashmir_art',
      bgTint: 0xe2b4b8,
      scrimTop: 0x1c0d14,
      scrimBottom: 0x12080d,
      scrimAlphaTop: 0.3,
      scrimAlphaBottom: 0.52,
      mistTint: 0xe2b4b8,
      snowCount: 20,
      snowWindX: -14,
      snowTint: 0xfb923c,
      threeFogColor: 0x1c0d14,
      threeMountainColor: 0x45212d,
      threeAccentColor: 0xfb923c,
      threeParticleMode: 'embers',
    },
    worldWidth: 3300,
    worldHeight: 950,
    spawn: { x: 110, y: 700 },
    bossTriggerX: 9999,
    exitGateX: 3200,
    platforms: [
      // Section 1: Starting Dock (x: 0..680)
      { x: 0, y: 760, width: 680, height: 190, kind: 'stone' },
      // Step-up timber ledges to Upper Timber Skyway
      { x: 460, y: 630, width: 170, height: 26, kind: 'timber' },
      { x: 640, y: 515, width: 170, height: 26, kind: 'timber' },

      // Route A: Upper Timber Skyway (y: 440..490, fast parkour with archers)
      { x: 840, y: 465, width: 320, height: 28, kind: 'timber' },
      { x: 1320, y: 445, width: 280, height: 26, kind: 'bridge' },
      { x: 1760, y: 480, width: 340, height: 28, kind: 'timber' },
      { x: 2240, y: 455, width: 220, height: 26, kind: 'bridge' },

      // Route B: Lower Frozen Docks (y: 760, spike-lined bridges & Brutes)
      { x: 830, y: 760, width: 420, height: 190, kind: 'bridge' },
      { x: 1420, y: 760, width: 460, height: 190, kind: 'bridge' },
      { x: 2040, y: 760, width: 380, height: 190, kind: 'bridge' },

      // Convergence & Section 3: Eastern Shrine Plaza (x: 2560..3300)
      { x: 2450, y: 610, width: 140, height: 26, kind: 'timber' },
      { x: 2560, y: 760, width: 740, height: 190, kind: 'stone' },
      { x: 2820, y: 615, width: 180, height: 26, kind: 'timber' },
    ],
    walls: [],
    hazards: [
      // Lower Frozen Dock spike traps
      { x: 990, y: 744, width: 90, height: 16 },
      { x: 1510, y: 744, width: 70, height: 16 },
      { x: 1730, y: 744, width: 70, height: 16 },
      { x: 2150, y: 744, width: 80, height: 16 },
    ],
    decor: [
      { x: 80, y: 760, kind: 'lantern' },
      { x: 220, y: 760, kind: 'milestone', label: 'Dal Lake Causeway' },
      { x: 560, y: 760, kind: 'lantern' },
      { x: 640, y: 760, kind: 'banner' },
      { x: 870, y: 465, kind: 'lantern' },
      { x: 1800, y: 480, kind: 'banner' },
      { x: 860, y: 760, kind: 'lantern' },
      { x: 1650, y: 760, kind: 'lantern' },
      { x: 2610, y: 760, kind: 'chinar' },
      { x: 2700, y: 760, kind: 'shrine' },
      { x: 2960, y: 760, kind: 'lantern' },
      { x: 3180, y: 760, kind: 'lantern' },
      { x: 3240, y: 760, kind: 'banner' },
    ],
    enemies: [
      // Starting Dock guard
      { x: 420, y: 720, kind: 'sepoy', patrolMinX: 300, patrolMaxX: 610, customTexture: 'enemy_lvl6' },

      // Upper Timber Skyway enemies
      { x: 1020, y: 425, kind: 'archer', patrolMinX: 880, patrolMaxX: 1120 },
      { x: 1460, y: 405, kind: 'sepoy', patrolMinX: 1360, patrolMaxX: 1560, customTexture: 'enemy_lvl6' },
      { x: 1960, y: 440, kind: 'archer', patrolMinX: 1800, patrolMaxX: 2060 },

      // Lower Frozen Docks enemies
      { x: 1150, y: 720, kind: 'brute', patrolMinX: 1105, patrolMaxX: 1215, customTexture: 'enemy_lvl6' },
      { x: 1650, y: 720, kind: 'brute', patrolMinX: 1615, patrolMaxX: 1695, customTexture: 'enemy_lvl6' },
      { x: 2320, y: 720, kind: 'sepoy', patrolMinX: 2265, patrolMaxX: 2385, customTexture: 'enemy_lvl6' },

      // Eastern Shrine Plaza defenders & Gatekeeper
      { x: 2910, y: 575, kind: 'archer', patrolMinX: 2855, patrolMaxX: 2965 },
      {
        x: 3040,
        y: 720,
        kind: 'brute',
        patrolMinX: 2840,
        patrolMaxX: 3140,
        isCaptain: true,
        customTexture: 'enemy_lvl6',
      },
    ],
  };
}
