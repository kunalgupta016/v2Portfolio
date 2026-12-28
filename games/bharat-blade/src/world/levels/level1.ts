import type { LevelData } from '../../types/game';

/**
 * Stage 1: Pahalgam Outskirts
 * Introductory snowy courtyard, elevated timber sniper perch, twin bridges over an icy chasm,
 * and a final Gatekeeper courtyard guarding the eastern exit gate.
 */
export function buildLevel1(): LevelData {
  return {
    stageNumber: 1,
    stageName: 'Pahalgam Outskirts',
    theme: {
      bgKey: 'bg_kashmir_art',
      bgTint: 0xd0dcf2,
      scrimTop: 0x090b16,
      scrimBottom: 0x0b0d18,
      scrimAlphaTop: 0.25,
      scrimAlphaBottom: 0.44,
      mistTint: 0xb4c2e1,
      snowCount: 18,
      snowWindX: -12,
      snowTint: 0xe0f2fe,
      threeFogColor: 0x0b1224,
      threeMountainColor: 0x243456,
      threeAccentColor: 0xf59e0b,
      threeParticleMode: 'snow',
    },
    worldWidth: 2600,
    worldHeight: 950,
    spawn: { x: 140, y: 700 },
    bossTriggerX: 2550,
    exitGateX: 2480,
    platforms: [
      // Starting Ziarat courtyard
      { x: 0, y: 760, width: 860, height: 190, kind: 'stone' },
      // Step-up timber ledge & elevated sniper perch
      { x: 460, y: 635, width: 180, height: 26, kind: 'timber' },
      { x: 650, y: 540, width: 250, height: 28, kind: 'timber' },
      // Split twin bridges over the icy chasm (120px entry gap, 150px mid-chasm, 120px exit gap)
      { x: 980, y: 760, width: 280, height: 32, kind: 'bridge' },
      { x: 1180, y: 625, width: 200, height: 26, kind: 'timber' },
      { x: 1410, y: 760, width: 300, height: 32, kind: 'bridge' },
      // Final Gatekeeper courtyard & elevated flank perch
      { x: 1830, y: 760, width: 770, height: 190, kind: 'stone' },
      { x: 1920, y: 630, width: 220, height: 26, kind: 'timber' },
    ],
    walls: [],
    hazards: [
      // Avoidable frost-spike patch beneath the eastern timber flank
      { x: 1960, y: 744, width: 90, height: 16 },
    ],
    decor: [
      { x: 90, y: 760, kind: 'milestone', label: 'Pahalgam Outskirts' },
      { x: 240, y: 760, kind: 'shrine' },
      { x: 420, y: 760, kind: 'chinar' },
      { x: 680, y: 760, kind: 'lantern' },
      { x: 700, y: 540, kind: 'lantern' },
      { x: 1010, y: 760, kind: 'lantern' },
      { x: 1230, y: 760, kind: 'banner' },
      { x: 1670, y: 760, kind: 'lantern' },
      { x: 1940, y: 760, kind: 'chinar' },
      { x: 2180, y: 760, kind: 'banner' },
      { x: 2430, y: 760, kind: 'lantern' },
      { x: 2530, y: 760, kind: 'shrine' },
    ],
    enemies: [
      { x: 620, y: 720, kind: 'sepoy', patrolMinX: 450, patrolMaxX: 800, customTexture: 'enemy_lvl1' },
      { x: 775, y: 500, kind: 'archer', patrolMinX: 690, patrolMaxX: 860 },
      { x: 1120, y: 720, kind: 'sepoy', patrolMinX: 1020, patrolMaxX: 1220, customTexture: 'enemy_lvl1' },
      { x: 1550, y: 720, kind: 'sepoy', patrolMinX: 1450, patrolMaxX: 1670, customTexture: 'enemy_lvl1' },
      { x: 2030, y: 590, kind: 'archer', patrolMinX: 1960, patrolMaxX: 2100 },
      { x: 2260, y: 720, kind: 'brute', patrolMinX: 2080, patrolMaxX: 2420, isCaptain: true, customTexture: 'enemy_lvl1' },
    ],
  };
}
