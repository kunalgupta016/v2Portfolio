import { crazyGames } from '../sdk/crazygames';
import type { SaveData, SkinDef, SkinId, UpgradeLevels } from '../types/game';

const SAVE_KEY = 'swing_rush_save_v1';

export const SKINS: SkinDef[] = [
  {
    id: 'cyan',
    name: 'Vayu Core',
    primary: '#00f5ff',
    secondary: '#0088ff',
    trail: '#00f5ff',
    cost: 0,
    description: 'Standard wind-runner kinetic core.',
    powerLabel: 'No Power (Default)',
    stats: { swingMult: 1, magnetBonus: 0, dashMult: 1, scoreMult: 1, comboBonus: 0, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'solar',
    name: 'Agni Rush',
    primary: '#ffbe0b',
    secondary: '#fb5607',
    trail: '#ff7b00',
    cost: 150,
    description: 'Blazing solar-fire propulsion.',
    powerLabel: '⚡ +10% Swing Power',
    stats: { swingMult: 1.1, magnetBonus: 0, dashMult: 1, scoreMult: 1, comboBonus: 0, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'violet',
    name: 'Maya Tether',
    primary: '#c77dff',
    secondary: '#7b2cbf',
    trail: '#9d4edd',
    cost: 450,
    description: 'Illusion-woven magnetic resonance.',
    powerLabel: '⚡ +14% Swing • 🧲 +90px Magnet',
    stats: { swingMult: 1.14, magnetBonus: 90, dashMult: 1, scoreMult: 1, comboBonus: 0, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'emerald',
    name: 'Prana Surge',
    primary: '#06ffa5',
    secondary: '#00b4d8',
    trail: '#06ffa5',
    cost: 1000,
    description: 'Hyper-efficient vital energy core.',
    powerLabel: '⚡ +18% Swing • 🧲 +130px • 🔋 +25% Dash',
    stats: { swingMult: 1.18, magnetBonus: 130, dashMult: 1.25, scoreMult: 1, comboBonus: 0, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'crimson',
    name: 'Rudra Strike',
    primary: '#ff2a55',
    secondary: '#ff5e1a',
    trail: '#ff2a55',
    cost: 2000,
    description: 'Fierce high-velocity interceptor.',
    powerLabel: '⚡ +22% Swing • 🧲 +170px • 🔋 +40% Dash • 🏆 +20% Score',
    stats: { swingMult: 1.22, magnetBonus: 170, dashMult: 1.4, scoreMult: 1.2, comboBonus: 0, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'frost',
    name: 'Himavat Drift',
    primary: '#72efdd',
    secondary: '#4ea8de',
    trail: '#a8dadc',
    cost: 3500,
    description: 'Glacial-steady momentum core.',
    powerLabel: '⚡ +26% Swing • 🧲 +210px • 🔋 +55% Dash • 🏆 +35% Score • ⏱ +1.5s Combo',
    stats: { swingMult: 1.26, magnetBonus: 210, dashMult: 1.55, scoreMult: 1.35, comboBonus: 1.5, overdriveBonus: 0, startShields: 0 },
  },
  {
    id: 'volt',
    name: 'Vajra Volt',
    primary: '#d4ff00',
    secondary: '#06ffa5',
    trail: '#d4ff00',
    cost: 6000,
    description: 'Thunderbolt overclocked capacitor.',
    powerLabel: '⚡ +30% Swing • 🧲 +250px • 🔋 +70% Dash • 🏆 +50% Score • 🔥 +2.5s Overdrive',
    stats: { swingMult: 1.3, magnetBonus: 250, dashMult: 1.7, scoreMult: 1.5, comboBonus: 1.8, overdriveBonus: 2.5, startShields: 1 },
  },
  {
    id: 'prism',
    name: 'Chakra Apex',
    primary: '#ff4d8d',
    secondary: '#00f5ff',
    trail: '#ffbe0b',
    cost: 10000,
    description: 'Supreme spinning prism core.',
    powerLabel: '⚡ +35% Swing • 🧲 +300px • 🔋 +85% Dash • 🏆 +75% Score • 🛡 +2 Shields • 🔥 +3.5s OD',
    stats: { swingMult: 1.35, magnetBonus: 300, dashMult: 1.85, scoreMult: 1.75, comboBonus: 2.2, overdriveBonus: 3.5, startShields: 2 },
  },
];

export interface UpgradeDef {
  key: keyof UpgradeLevels;
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costMult: number;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    key: 'grappleRange',
    name: 'Vine Reach',
    description: '+8px grapple latch radius per level.',
    maxLevel: 30,
    baseCost: 35,
    costMult: 1.22,
  },
  {
    key: 'swingTorque',
    name: 'Momentum Swing',
    description: 'Boosts swing acceleration & perfect launch power.',
    maxLevel: 30,
    baseCost: 45,
    costMult: 1.22,
  },
  {
    key: 'magnetCore',
    name: 'Relic Magnet',
    description: '+12px magnetic shard pull radius per level.',
    maxLevel: 30,
    baseCost: 40,
    costMult: 1.22,
  },
  {
    key: 'dashRecharge',
    name: 'Wind Gust',
    description: '+6% faster Air Dash recharge per level.',
    maxLevel: 30,
    baseCost: 50,
    costMult: 1.22,
  },
  {
    key: 'shieldCap',
    name: 'Stone Aegis',
    description: 'Start with Shield; +1 extra Shield every 10 levels.',
    maxLevel: 30,
    baseCost: 90,
    costMult: 1.23,
  },
  {
    key: 'shardGreed',
    name: 'Treasure Sense',
    description: '+10% bonus Shards earned per level (up to 4x at Lv.30).',
    maxLevel: 30,
    baseCost: 60,
    costMult: 1.24,
  },
  {
    key: 'overdriveBoost',
    name: 'Spirit Rush',
    description: '+0.15s Overdrive duration per level.',
    maxLevel: 30,
    baseCost: 55,
    costMult: 1.23,
  },
];

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return Math.round(def.baseCost * Math.pow(def.costMult, currentLevel));
}

function defaultSave(): SaveData {
  return {
    playerName: '',
    highScore: 0,
    bestDistance: 0,
    bestCombo: 0,
    shards: 0,
    totalRuns: 0,
    upgrades: {
      grappleRange: 0,
      swingTorque: 0,
      magnetCore: 0,
      shieldCap: 0,
      dashRecharge: 0,
      shardGreed: 0,
      overdriveBoost: 0,
    },
    unlockedSkins: ['cyan'],
    selectedSkin: 'cyan',
    settings: {
      volume: 0.7,
      muted: false,
      musicEnabled: true,
      soundTheme: 'himalayan',
      screenShake: true,
      showGuide: true,
    },
    tutorialSeen: false,
    bestGhost: [],
    unlockedLevel: 1,
    levelStars: {},
  };
}

export class SaveManager {
  data: SaveData;

  constructor() {
    this.data = this.load();
  }

  load(): SaveData {
    const raw = crazyGames.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    try {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const def = defaultSave();
      return {
        ...def,
        ...parsed,
        upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
        settings: { ...def.settings, ...(parsed.settings ?? {}) },
        unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
          ? parsed.unlockedSkins
          : def.unlockedSkins,
        levelStars: { ...(parsed.levelStars ?? {}) },
      };
    } catch {
      return defaultSave();
    }
  }

  save(): void {
    crazyGames.setItem(SAVE_KEY, JSON.stringify(this.data));
  }

  reset(): void {
    this.data = defaultSave();
    this.save();
  }

  getSkin(): SkinDef {
    return SKINS.find((s) => s.id === this.data.selectedSkin) ?? SKINS[0];
  }

  buyUpgrade(key: keyof UpgradeLevels): boolean {
    const def = UPGRADE_DEFS.find((u) => u.key === key);
    if (!def) return false;
    const lvl = this.data.upgrades[key];
    if (lvl >= def.maxLevel) return false;
    const cost = getUpgradeCost(def, lvl);
    if (this.data.shards < cost) return false;
    this.data.shards -= cost;
    this.data.upgrades[key] = lvl + 1;
    this.save();
    return true;
  }

  unlockOrSelectSkin(id: SkinId): boolean {
    if (this.data.unlockedSkins.includes(id)) {
      this.data.selectedSkin = id;
      this.save();
      return true;
    }
    const skin = SKINS.find((s) => s.id === id);
    if (!skin || this.data.shards < skin.cost) return false;
    this.data.shards -= skin.cost;
    this.data.unlockedSkins.push(id);
    this.data.selectedSkin = id;
    this.save();
    return true;
  }
}
