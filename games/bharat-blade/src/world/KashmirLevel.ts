import type { LevelData } from '../types/game';
import { buildLevel1 } from './levels/level1';
import { buildLevel2 } from './levels/level2';
import { buildLevel3 } from './levels/level3';
import { buildLevel4 } from './levels/level4';
import { buildLevel5 } from './levels/level5';
import { buildLevel6 } from './levels/level6';
import { buildLevel7 } from './levels/level7';
import { buildLevel8 } from './levels/level8';
import { buildLevel9 } from './levels/level9';
import { buildLevel10 } from './levels/level10';

export const KASHMIR_STAGE_NAMES: readonly string[] = [
  'Pahalgam Outskirts',
  'Lidder Frozen Bridge',
  'Aru Valley Ravine',
  'Gulmarg Pine Ridge',
  'Sonamarg Ice Shaft',
  'Dal Lake Causeway',
  'Betaab Gorge',
  'Yousmarg Citadel',
  'Pir Panjal Ascent',
  'Frost-Yaksha Sanctum',
];

const LEVEL_BUILDERS: readonly (() => LevelData)[] = [
  buildLevel1,
  buildLevel2,
  buildLevel3,
  buildLevel4,
  buildLevel5,
  buildLevel6,
  buildLevel7,
  buildLevel8,
  buildLevel9,
  buildLevel10,
];

/**
 * Returns the unique handcrafted level architecture and snowy Kashmir background theme
 * for the requested stage (1-10).
 */
export function buildKashmirLevel(stage = 1): LevelData {
  const index = Math.max(0, Math.min(LEVEL_BUILDERS.length - 1, Math.floor(stage) - 1));
  return LEVEL_BUILDERS[index]();
}
