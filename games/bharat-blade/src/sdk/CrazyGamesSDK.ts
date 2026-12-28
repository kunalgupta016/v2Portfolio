import type { SaveData } from '../types/game';

interface CrazyGamesSDKGlobal {
  init?: () => Promise<void>;
  game?: {
    gameplayStart: () => void;
    gameplayStop: () => void;
    happytime: () => void;
    settings?: {
      muteAudio?: boolean;
    };
    addSettingsChangeListener?: (cb: (settings: { muteAudio?: boolean }) => void) => void;
  };
  ad?: {
    requestAd: (
      type: 'midgame' | 'rewarded',
      callbacks: {
        adStarted?: () => void;
        adFinished?: () => void;
        adError?: (error: unknown) => void;
      }
    ) => void;
  };
  data?: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
  };
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: CrazyGamesSDKGlobal;
    };
  }
}

const SAVE_KEY = 'bharat_blade_kashmir_v1';

const DEFAULT_SAVE: SaveData = {
  bestSouls: 0,
  totalSouls: 0,
  bonusMaxHpLevel: 0,
  bonusDamageLevel: 0,
  kashmirCleared: false,
  highestUnlockedStage: 1,
  unlockedPowers: [],
  storySeen: false,
};

class CrazyGamesWrapper {
  private initialized = false;
  private ready = false;
  private gameplayActive = false;

  async init(onMuteChange?: (muted: boolean) => void): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    const sdk = window.CrazyGames?.SDK;
    if (!sdk) return;

    try {
      if (sdk.init) {
        await sdk.init();
      }
      this.ready = true;
      if (sdk.game?.settings?.muteAudio !== undefined && onMuteChange) {
        onMuteChange(Boolean(sdk.game.settings.muteAudio));
      }
      sdk.game?.addSettingsChangeListener?.((settings) => {
        if (settings.muteAudio !== undefined && onMuteChange) {
          onMuteChange(Boolean(settings.muteAudio));
        }
      });
    } catch {
      // Adblockers or local dev may prevent SDK init; fail silently so game stays 100% playable.
      this.ready = false;
    }
  }

  gameplayStart(): void {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    if (!this.ready) return;
    try {
      window.CrazyGames?.SDK?.game?.gameplayStart();
    } catch {
      // ignore
    }
  }

  gameplayStop(): void {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    if (!this.ready) return;
    try {
      window.CrazyGames?.SDK?.game?.gameplayStop();
    } catch {
      // ignore
    }
  }

  happyTime(): void {
    if (!this.ready) return;
    try {
      window.CrazyGames?.SDK?.game?.happytime();
    } catch {
      // ignore
    }
  }

  requestRewardedAd(onPauseAudio: (paused: boolean) => void): Promise<boolean> {
    return new Promise((resolve) => {
      const ad = this.ready ? window.CrazyGames?.SDK?.ad : undefined;
      if (!ad) {
        // Local dev fallback: grant reward cleanly
        resolve(true);
        return;
      }
      try {
        ad.requestAd('rewarded', {
          adStarted: () => onPauseAudio(true),
          adFinished: () => {
            onPauseAudio(false);
            resolve(true);
          },
          adError: () => {
            onPauseAudio(false);
            resolve(false);
          },
        });
      } catch {
        onPauseAudio(false);
        resolve(false);
      }
    });
  }

  requestMidgameAd(onPauseAudio: (paused: boolean) => void): Promise<void> {
    return new Promise((resolve) => {
      const ad = this.ready ? window.CrazyGames?.SDK?.ad : undefined;
      if (!ad) {
        resolve();
        return;
      }
      try {
        ad.requestAd('midgame', {
          adStarted: () => onPauseAudio(true),
          adFinished: () => {
            onPauseAudio(false);
            resolve();
          },
          adError: () => {
            onPauseAudio(false);
            resolve();
          },
        });
      } catch {
        onPauseAudio(false);
        resolve();
      }
    });
  }

  loadSave(): SaveData {
    try {
      const raw =
        (this.ready ? window.CrazyGames?.SDK?.data?.getItem(SAVE_KEY) : null) ??
        window.localStorage.getItem(SAVE_KEY);
      if (!raw) return { ...DEFAULT_SAVE };
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  writeSave(save: SaveData): void {
    try {
      const raw = JSON.stringify(save);
      if (this.ready) {
        window.CrazyGames?.SDK?.data?.setItem(SAVE_KEY, raw);
      }
      window.localStorage.setItem(SAVE_KEY, raw);
    } catch {
      // ignore storage quota errors
    }
  }
}

export const CrazyGames = new CrazyGamesWrapper();
