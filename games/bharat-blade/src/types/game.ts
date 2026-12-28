export type GamePhaseState = 'title' | 'chronicle' | 'levels' | 'profile' | 'settings' | 'playing' | 'paused' | 'gameover' | 'victory';

export type EnemyKind = 'sepoy' | 'archer' | 'brute' | 'yaksha';

export interface PlayerStats {
  hp: number;
  maxHp: number;
  lives: number;
  maxLives: number;
  flasks: number;
  maxFlasks: number;
  gold: number;
  souls: number;
  comboCount: number;
  chakramCooldownRatio: number; // 0 = ready, 1 = just used
  isRolling: boolean;
  stage: number;
  maxStages: number;
  stageName: string;
  enemiesRemaining: number;
  gateOpen: boolean;
}

export interface BossHudState {
  active: boolean;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
}

export interface RunSummary {
  kills: number;
  gold: number;
  souls: number;
  timeSeconds: number;
  bossDefeated: boolean;
  revivedOnce: boolean;
  unlockedPower?: {
    id: string;
    name: string;
    description: string;
  };
}

export interface InputActions {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  rollPressed: boolean;
  attackPressed: boolean;
  chakramPressed: boolean;
  healPressed: boolean;
}

export interface EnemySpawn {
  x: number;
  y: number;
  kind: EnemyKind;
  patrolMinX?: number;
  patrolMaxX?: number;
  isCaptain?: boolean;
  customTexture?: string;
}

export interface PlatformDef {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'stone' | 'timber' | 'bridge';
}

export interface WallDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HazardDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DecorDef {
  x: number;
  y: number;
  kind: 'shrine' | 'lantern' | 'chinar' | 'banner' | 'milestone';
  label?: string;
}

export interface LevelTheme {
  bgKey: string;
  bgTint: number;
  scrimTop: number;
  scrimBottom: number;
  scrimAlphaTop: number;
  scrimAlphaBottom: number;
  mistTint: number;
  snowCount: number;
  snowWindX: number;
  snowTint: number;
  threeSkyColor?: number;
  threeFogColor?: number;
  threeMountainColor?: number;
  threeAccentColor?: number;
  threeParticleMode?: 'snow' | 'ash' | 'embers' | 'shards';
}

export interface LevelData {
  stageNumber: number;
  stageName: string;
  theme?: LevelTheme;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  bossTriggerX: number;
  exitGateX?: number;
  platforms: PlatformDef[];
  walls: WallDef[];
  hazards: HazardDef[];
  decor: DecorDef[];
  enemies: EnemySpawn[];
}

export interface SaveData {
  bestSouls: number;
  totalSouls: number;
  bonusMaxHpLevel: number;
  bonusDamageLevel: number;
  kashmirCleared: boolean;
  highestUnlockedStage: number;
  unlockedPowers: string[];
  storySeen: boolean;
}
