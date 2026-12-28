export interface Vec2 {
  x: number;
  y: number;
}

export interface GhostSample {
  t: number;
  x: number;
  y: number;
}

export type GamePhase = 'menu' | 'playing' | 'paused' | 'gameover' | 'levelclear';

export type GameMode = 'endless' | 'level';

export type BiomeId = 'obsidian' | 'solar' | 'cryo' | 'void';

export interface LevelDef {
  id: number;
  name: string;
  biome: BiomeId;
  targetDistance: number;
  parTime: number;
  targetShards: number;
  seed: number;
  difficulty: number;
  allowMoving: boolean;
  allowLasers: boolean;
  allowOrbs: boolean;
  allowBarriers: boolean;
}

export type AnchorKind = 'normal' | 'boost' | 'moving';

export interface Anchor {
  id: number;
  x: number;
  y: number;
  baseY: number;
  radius: number;
  kind: AnchorKind;
  phase: number;
  amp: number;
  freq: number;
  pulse: number;
  usedCount: number;
}

export type HazardKind = 'laser' | 'orb' | 'barrier';

export interface Hazard {
  id: number;
  kind: HazardKind;
  x: number;
  y: number;
  // For laser: endpoint or angle/length
  x2: number;
  y2: number;
  radius: number;
  angle: number;
  rotSpeed: number;
  active: boolean;
  broken: boolean;
  nearMissed: boolean;
}

export interface Bumper {
  id: number;
  x: number;
  y: number;
  radius: number;
  hitFlash: number;
}

export interface Trampoline {
  id: number;
  x: number;
  y: number;
  width: number;
  bounceFlash: number;
}

export interface BoostRing {
  id: number;
  x: number;
  y: number;
  radius: number;
  angle: number;
  triggered: boolean;
}

export interface Pickup {
  id: number;
  kind: 'shard' | 'dash' | 'shield';
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  bobPhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  glow?: boolean;
  ring?: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface UpgradeLevels {
  grappleRange: number;
  swingTorque: number;
  magnetCore: number;
  shieldCap: number;
  dashRecharge: number;
  shardGreed: number;
  overdriveBoost: number;
}

export type SkinId =
  | 'cyan'
  | 'solar'
  | 'violet'
  | 'emerald'
  | 'crimson'
  | 'frost'
  | 'volt'
  | 'prism';

export interface SkinStats {
  swingMult: number;
  magnetBonus: number;
  dashMult: number;
  scoreMult: number;
  comboBonus: number;
  overdriveBonus: number;
  startShields: number;
}

export interface SkinDef {
  id: SkinId;
  name: string;
  primary: string;
  secondary: string;
  trail: string;
  cost: number;
  description: string;
  powerLabel: string;
  stats: SkinStats;
}

export type SoundTheme = 'himalayan' | 'jungle' | 'zen' | 'synth';

export interface GameSettings {
  volume: number;
  muted: boolean;
  musicEnabled: boolean;
  soundTheme: SoundTheme;
  screenShake: boolean;
  showGuide: boolean;
}

export interface SaveData {
  playerName: string;
  highScore: number;
  bestDistance: number;
  bestCombo: number;
  shards: number;
  totalRuns: number;
  upgrades: UpgradeLevels;
  unlockedSkins: SkinId[];
  selectedSkin: SkinId;
  settings: GameSettings;
  tutorialSeen: boolean;
  bestGhost: GhostSample[];
  unlockedLevel: number;
  levelStars: Record<number, number>;
}

export interface RunStats {
  mode: GameMode;
  levelId: number;
  score: number;
  distance: number;
  elapsedTime: number;
  shardsCollected: number;
  maxCombo: number;
  perfectReleases: number;
  nearMisses: number;
  topSpeed: number;
  starsEarned: number;
  starTimeMet: boolean;
  starShardsMet: boolean;
  isNewBest: boolean;
  shardReviveUsed: boolean;
  adReviveUsed: boolean;
  doubleShardsClaimed: boolean;
}
