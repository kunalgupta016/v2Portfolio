import { LevelData } from '../../types/game';

export function buildLevel8(): LevelData {
  return {
    stageNumber: 8,
    stageName: 'Yousmarg Citadel',
    theme: {
      bgKey: 'bg_kashmir_summit',
      bgTint: 0xc8b4e6,
      scrimTop: 0x130b1f,
      scrimBottom: 0x0e0917,
      scrimAlphaTop: 0.32,
      scrimAlphaBottom: 0.52,
      mistTint: 0xc4b5fd,
      snowCount: 28,
      snowWindX: -26,
      snowTint: 0xe0f2fe,
      threeFogColor: 0x140b24,
      threeMountainColor: 0x2e1e4d,
      threeAccentColor: 0xfbbf24,
      threeParticleMode: 'ash',
    },
    worldWidth: 3460,
    worldHeight: 950,
    spawn: { x: 110, y: 690 },
    bossTriggerX: 3460,
    exitGateX: 3380,
    platforms: [
      // Section 1: Western Siege Approach & Moat Bridge
      { x: 0, y: 760, width: 520, height: 190, kind: 'stone' },
      { x: 550, y: 740, width: 160, height: 24, kind: 'bridge' },
      // Timber scaffolding & Outer Citadel Wall parapet cap
      { x: 645, y: 640, width: 120, height: 22, kind: 'timber' },
      { x: 772, y: 460, width: 80, height: 24, kind: 'stone' },

      // Section 2: Walled Inner Courtyard (x: 920..2100)
      { x: 870, y: 600, width: 120, height: 22, kind: 'timber' },
      { x: 920, y: 760, width: 1180, height: 190, kind: 'stone' },
      // West & East Upper Archer Balconies (y: 520) + access & catwalk
      { x: 1000, y: 640, width: 140, height: 22, kind: 'timber' },
      { x: 1050, y: 520, width: 260, height: 24, kind: 'stone' },
      { x: 1390, y: 560, width: 150, height: 22, kind: 'bridge' },
      { x: 1620, y: 520, width: 280, height: 24, kind: 'stone' },
      { x: 1820, y: 640, width: 140, height: 22, kind: 'timber' },
      // Inner Keep East Wall Parapet
      { x: 2020, y: 560, width: 90, height: 24, kind: 'stone' },

      // Section 3: Broken Rampart Bridge
      { x: 2230, y: 590, width: 170, height: 26, kind: 'bridge' },
      { x: 2540, y: 640, width: 160, height: 26, kind: 'bridge' },

      // Section 4: Citadel Exit Gate & Gatekeeper Arena
      { x: 2820, y: 700, width: 640, height: 250, kind: 'stone' },
    ],
    walls: [
      // Siege Tower Wall (forms 150px wall-jump shaft with Outer Citadel Wall)
      { x: 566, y: 390, width: 64, height: 220 },
      // Outer Citadel Wall (x: 780, up to y: 460)
      { x: 780, y: 460, width: 64, height: 490 },
      // Inner Courtyard East Keep Wall
      { x: 2036, y: 560, width: 64, height: 200 },
    ],
    hazards: [
      // Courtyard spiked pit
      { x: 1430, y: 744, width: 100, height: 16 },
    ],
    decor: [
      { x: 150, y: 760, kind: 'lantern' },
      { x: 220, y: 760, kind: 'milestone', label: 'Yousmarg Citadel — Outer Gate' },
      { x: 380, y: 760, kind: 'banner' },
      { x: 812, y: 460, kind: 'lantern' },
      { x: 1000, y: 760, kind: 'shrine' },
      { x: 1100, y: 520, kind: 'lantern' },
      { x: 1280, y: 760, kind: 'banner' },
      { x: 1580, y: 760, kind: 'chinar' },
      { x: 1840, y: 520, kind: 'banner' },
      { x: 1960, y: 760, kind: 'lantern' },
      { x: 2260, y: 590, kind: 'lantern' },
      { x: 2880, y: 700, kind: 'banner' },
      { x: 3310, y: 700, kind: 'lantern' },
      { x: 3420, y: 700, kind: 'milestone', label: 'Citadel Exit' },
    ],
    enemies: [
      // Outer Siege Approach
      { x: 370, y: 710, kind: 'sepoy', patrolMinX: 250, patrolMaxX: 480 },
      // Inner Courtyard Balconies (y: 520)
      { x: 1180, y: 470, kind: 'archer', patrolMinX: 1090, patrolMaxX: 1270 },
      { x: 1760, y: 470, kind: 'archer', patrolMinX: 1660, patrolMaxX: 1860 },
      // Inner Courtyard Floor
      { x: 1150, y: 710, kind: 'sepoy', patrolMinX: 980, patrolMaxX: 1370 },
      { x: 1740, y: 700, kind: 'brute', patrolMinX: 1580, patrolMaxX: 2000, customTexture: 'enemy_lvl8' },
      // Broken Rampart Bridge
      { x: 2330, y: 540, kind: 'archer', patrolMinX: 2270, patrolMaxX: 2360 },
      // Final Eastern Gatekeeper Arena
      { x: 2950, y: 650, kind: 'sepoy', patrolMinX: 2865, patrolMaxX: 3060 },
      { x: 3180, y: 640, kind: 'brute', patrolMinX: 2920, patrolMaxX: 3340, isCaptain: true, customTexture: 'enemy_lvl8' },
    ],
  };
}
