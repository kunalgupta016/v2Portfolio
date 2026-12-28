import type { LevelData } from '../../types/game';

export function buildLevel10(): LevelData {
  return {
    stageNumber: 10,
    stageName: 'Frost-Yaksha Sanctum',
    theme: {
      bgKey: 'bg_kashmir_summit',
      bgTint: 0x9aaeff,
      scrimTop: 0x09081c,
      scrimBottom: 0x0e0814,
      scrimAlphaTop: 0.34,
      scrimAlphaBottom: 0.54,
      mistTint: 0x7dd3fc,
      snowCount: 36,
      snowWindX: -42,
      snowTint: 0xbae6fd,
      threeFogColor: 0x09081c,
      threeMountainColor: 0x1c1e4a,
      threeAccentColor: 0x38bdf8,
      threeParticleMode: 'shards',
    },
    worldWidth: 1680,
    worldHeight: 950,
    spawn: { x: 140, y: 690 },
    bossTriggerX: 440,
    platforms: [
      // Grand Sanctum stone arena floor
      { x: 0, y: 760, width: 1680, height: 190, kind: 'stone' },
      // Flanking high timber perches (170px above floor, reachable via double jump or wall-kick)
      { x: 140, y: 590, width: 260, height: 24, kind: 'timber' },
      { x: 1280, y: 590, width: 260, height: 24, kind: 'timber' },
      // Central overhead rope bridge (125px above perches, 160px horizontal span)
      { x: 560, y: 465, width: 560, height: 20, kind: 'bridge' },
    ],
    walls: [
      // Sanctum perimeter monoliths (doubles as wall-kick surfaces for flanking perches)
      { x: 0, y: 260, width: 64, height: 500 },
      { x: 1616, y: 260, width: 64, height: 500 },
    ],
    hazards: [],
    decor: [
      { x: 115, y: 760, kind: 'milestone', label: 'Sanctum Threshold' },
      { x: 240, y: 590, kind: 'lantern' },
      { x: 440, y: 760, kind: 'banner' },
      { x: 840, y: 465, kind: 'shrine' },
      { x: 1240, y: 760, kind: 'banner' },
      { x: 1440, y: 590, kind: 'lantern' },
      { x: 1550, y: 760, kind: 'shrine' },
    ],
    enemies: [
      {
        x: 1180,
        y: 700,
        kind: 'yaksha',
        patrolMinX: 180,
        patrolMaxX: 1500,
        customTexture: 'enemy_lvl10',
      },
    ],
  };
}
