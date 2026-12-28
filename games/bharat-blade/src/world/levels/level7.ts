import type { LevelData } from '../../types/game';

/**
 * Stage 7: Betaab Gorge
 * 4-tier mountain zig-zag switchback ascent from the valley floor (y: 760)
 * through Tier 1 (y: 630), Tier 2 (y: 495), and Tier 3 (y: 360),
 * culminating in a gorge sky-bridge leap to the high cliff Gatekeeper Arena (y: 460).
 */
export function buildLevel7(): LevelData {
  return {
    stageNumber: 7,
    stageName: 'Betaab Gorge',
    theme: {
      bgKey: 'bg_kashmir_gorge',
      bgTint: 0xa4d9d0,
      scrimTop: 0x081716,
      scrimBottom: 0x0a1c1a,
      scrimAlphaTop: 0.28,
      scrimAlphaBottom: 0.48,
      mistTint: 0x99f6e4,
      snowCount: 24,
      snowWindX: 20,
      snowTint: 0xe0f2fe,
      threeFogColor: 0x081b1a,
      threeMountainColor: 0x1c4542,
      threeAccentColor: 0x2dd4bf,
      threeParticleMode: 'snow',
    },
    worldWidth: 3000,
    worldHeight: 950,
    spawn: { x: 110, y: 700 },
    bossTriggerX: 2950,
    exitGateX: 2900,
    platforms: [
      // Valley floor entry
      { x: 0, y: 760, width: 820, height: 190, kind: 'stone' },
      // Tier 1 (y: 630) — left-to-right climb
      { x: 740, y: 630, width: 320, height: 28, kind: 'timber' },
      { x: 1200, y: 630, width: 340, height: 28, kind: 'timber' },
      // Tier 2 (y: 495) — right-to-left switchback
      { x: 1320, y: 495, width: 300, height: 28, kind: 'timber' },
      { x: 860, y: 495, width: 310, height: 28, kind: 'timber' },
      { x: 420, y: 495, width: 290, height: 28, kind: 'timber' },
      // Tier 3 (y: 360) — left-to-right high ascent
      { x: 480, y: 360, width: 310, height: 28, kind: 'timber' },
      { x: 950, y: 360, width: 320, height: 28, kind: 'timber' },
      { x: 1430, y: 360, width: 280, height: 28, kind: 'timber' },
      // Dramatic gorge sky-bridge
      { x: 1890, y: 420, width: 280, height: 32, kind: 'bridge' },
      // High cliff Gatekeeper Arena & elevated flank perch
      { x: 2340, y: 460, width: 660, height: 490, kind: 'stone' },
      { x: 2440, y: 340, width: 200, height: 26, kind: 'timber' },
    ],
    walls: [
      // Eastern switchback rock buttress (frames Tier 1 -> Tier 2 turn)
      { x: 1640, y: 440, width: 64, height: 320 },
      // Western switchback cliff face (frames Tier 2 -> Tier 3 turn)
      { x: 320, y: 310, width: 64, height: 260 },
    ],
    hazards: [
      { x: 310, y: 744, width: 70, height: 16 },
      { x: 1540, y: 344, width: 70, height: 16 },
    ],
    decor: [
      { x: 80, y: 760, kind: 'milestone', label: 'Betaab Gorge' },
      { x: 210, y: 760, kind: 'shrine' },
      { x: 410, y: 760, kind: 'chinar' },
      { x: 760, y: 630, kind: 'lantern' },
      { x: 1500, y: 630, kind: 'banner' },
      { x: 1580, y: 495, kind: 'lantern' },
      { x: 470, y: 495, kind: 'banner' },
      { x: 510, y: 360, kind: 'lantern' },
      { x: 1490, y: 360, kind: 'shrine' },
      { x: 1660, y: 360, kind: 'banner' },
      { x: 1920, y: 420, kind: 'lantern' },
      { x: 2140, y: 420, kind: 'lantern' },
      { x: 2410, y: 460, kind: 'chinar' },
      { x: 2680, y: 460, kind: 'banner' },
      { x: 2850, y: 460, kind: 'lantern' },
      { x: 2950, y: 460, kind: 'shrine' },
    ],
    enemies: [
      { x: 600, y: 720, kind: 'sepoy', patrolMinX: 450, patrolMaxX: 770 },
      { x: 900, y: 590, kind: 'sepoy', patrolMinX: 780, patrolMaxX: 1020 },
      { x: 1370, y: 590, kind: 'archer', patrolMinX: 1240, patrolMaxX: 1500 },
      { x: 1470, y: 455, kind: 'sepoy', patrolMinX: 1365, patrolMaxX: 1575 },
      { x: 1015, y: 455, kind: 'archer', patrolMinX: 900, patrolMaxX: 1130 },
      { x: 565, y: 455, kind: 'brute', patrolMinX: 460, patrolMaxX: 670, customTexture: 'enemy_lvl7' },
      { x: 635, y: 320, kind: 'sepoy', patrolMinX: 520, patrolMaxX: 750 },
      { x: 1110, y: 320, kind: 'archer', patrolMinX: 990, patrolMaxX: 1230 },
      { x: 2030, y: 380, kind: 'sepoy', patrolMinX: 1930, patrolMaxX: 2130 },
      { x: 2540, y: 300, kind: 'archer', patrolMinX: 2480, patrolMaxX: 2600 },
      { x: 2720, y: 420, kind: 'brute', patrolMinX: 2520, patrolMaxX: 2840, isCaptain: true, customTexture: 'enemy_lvl7' },
    ],
  };
}
