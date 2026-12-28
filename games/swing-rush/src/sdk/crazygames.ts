/**
 * CrazyGames SDK v3 Wrapper
 * Handles initialization, loadingStart/Stop, gameplayStart/Stop, happytime,
 * platform muteAudio listener, ads (midgame & rewarded), and cloud/local data.
 */

interface CrazyGamesSDKWindow extends Window {
  CrazyGames?: {
    SDK?: {
      init: () => Promise<void>;
      environment?: string;
      game?: {
        gameplayStart: () => void;
        gameplayStop: () => void;
        happytime: () => void;
        loadingStart?: () => void;
        loadingStop?: () => void;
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
    };
  };
}

class CrazyGamesBridge {
  private initialized = false;
  private available = false;
  private gameplayActive = false;

  async init(onPlatformMuteChange?: (muted: boolean) => void): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    const w = window as CrazyGamesSDKWindow;
    const sdk = w.CrazyGames?.SDK;
    if (!sdk) {
      this.available = false;
      return;
    }

    try {
      sdk.game?.loadingStart?.();
      await sdk.init();
      this.available = sdk.environment !== 'disabled';
      sdk.game?.loadingStop?.();

      if (this.available && onPlatformMuteChange) {
        if (sdk.game?.settings?.muteAudio) {
          onPlatformMuteChange(true);
        }
        sdk.game?.addSettingsChangeListener?.((newSettings) => {
          if (typeof newSettings.muteAudio === 'boolean') {
            onPlatformMuteChange(newSettings.muteAudio);
          }
        });
      }
    } catch {
      this.available = false;
    }
  }

  isAvailable(): boolean {
    return this.available;
  }

  gameplayStart(): void {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    if (!this.available) return;
    try {
      (window as CrazyGamesSDKWindow).CrazyGames?.SDK?.game?.gameplayStart();
    } catch {
      // Ignore SDK errors in local/sandboxed environments
    }
  }

  gameplayStop(): void {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    if (!this.available) return;
    try {
      (window as CrazyGamesSDKWindow).CrazyGames?.SDK?.game?.gameplayStop();
    } catch {
      // Ignore
    }
  }

  happytime(): void {
    if (!this.available) return;
    try {
      (window as CrazyGamesSDKWindow).CrazyGames?.SDK?.game?.happytime();
    } catch {
      // Ignore
    }
  }

  requestAd(
    type: 'midgame' | 'rewarded',
    onMuteChange: (muted: boolean) => void
  ): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.available) {
        resolve(type === 'rewarded');
        return;
      }

      const sdk = (window as CrazyGamesSDKWindow).CrazyGames?.SDK;
      if (!sdk?.ad) {
        resolve(false);
        return;
      }

      this.gameplayStop();

      try {
        sdk.ad.requestAd(type, {
          adStarted: () => {
            onMuteChange(true);
          },
          adFinished: () => {
            onMuteChange(false);
            resolve(true);
          },
          adError: () => {
            onMuteChange(false);
            resolve(false);
          },
        });
      } catch {
        onMuteChange(false);
        resolve(false);
      }
    });
  }

  getItem(key: string): string | null {
    if (this.available) {
      try {
        const val = (window as CrazyGamesSDKWindow).CrazyGames?.SDK?.data?.getItem(key);
        if (val !== undefined && val !== null) return val;
      } catch {
        // Fallback to localStorage
      }
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    if (this.available) {
      try {
        (window as CrazyGamesSDKWindow).CrazyGames?.SDK?.data?.setItem(key, value);
      } catch {
        // Fallback
      }
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota errors
    }
  }
}

export const crazyGames = new CrazyGamesBridge();
