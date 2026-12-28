import { ThreeBookFlip } from './ThreeBookFlip';
import type {
  BossHudState,
  GamePhaseState,
  InputActions,
  PlayerStats,
  RunSummary,
  SaveData,
} from '../types/game';
import { KASHMIR_STAGE_NAMES } from '../world/KashmirLevel';

export interface UICallbacks {
  onStartGame: (stage?: number) => void;
  onPause?: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenMap?: () => void;
  onToggleMute: () => void;
  onUpgradeHp: () => void;
  onUpgradeDamage: () => void;
  onReviveWithAd: () => void;
  onDoubleSoulsWithAd: () => void;
  onMarkStorySeen?: () => void;
}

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

const POWER_LABELS: Record<string, string> = {
  frost_lotus: 'Frost-Lotus Chakram',
};

const ICON_FROST_LOTUS =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.3 4.8L19 5l-1.8 4.7L22 12l-4.8 2.3L19 19l-4.7-1.8L12 22l-2.3-4.8L5 19l1.8-4.7L2 12l4.8-2.3L5 5l4.7 1.8L12 2zm0 5.5A4.5 4.5 0 1 0 12 16.5a4.5 4.5 0 0 0 0-9z"/></svg>';

const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';

const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';

const ICON_PAUSE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';

const ICON_COIN =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="#f0d082" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#8a6825" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#8a6825"/></svg>';

const ICON_SOUL =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="#7ed4b4" aria-hidden="true"><path d="M12 2C9.2 6.1 6 9.1 6 13.5 6 17.1 8.7 20 12 20s6-2.9 6-6.5C18 9.1 14.8 6.1 12 2zm0 15c-1.7 0-3-1.4-3-3.2 0-1.9 1.3-3.7 3-5.9 1.7 2.2 3 4 3 5.9 0 1.8-1.3 3.2-3 3.2z"/></svg>';

const ICON_BRASS_LOCK =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 1 1 4 0v2h-4V7zm3 8.73V17a1 1 0 1 1-2 0v-1.27a1.5 1.5 0 1 1 2 0z"/></svg>';

function getHpUpgradeCost(level: number): number {
  return 30 + level * 25;
}

function getDamageUpgradeCost(level: number): number {
  return 35 + level * 30;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class UIManager {
  private readonly container: HTMLElement;
  private readonly callbacks: UICallbacks;

  private rootEl!: HTMLDivElement;

  // Screen containers
  private titleScreenEl!: HTMLDivElement;
  private chronicleScreenEl!: HTMLDivElement;
  private levelsScreenEl!: HTMLDivElement;
  private profileScreenEl!: HTMLDivElement;
  private settingsScreenEl!: HTMLDivElement;
  private hudScreenEl!: HTMLDivElement;
  private pauseScreenEl!: HTMLDivElement;
  private summaryScreenEl!: HTMLDivElement;

  // Home Page elements
  private titleClearedSealEl!: HTMLDivElement;

  // Chronicle Book (PageFlip) elements
  private chronicleBookMountEl!: HTMLDivElement;
  private chronicleFolioLabelEl!: HTMLSpanElement;
  private chroniclePrevBtnEl!: HTMLButtonElement;
  private chronicleNextBtnEl!: HTMLButtonElement;
  private threeBook: ThreeBookFlip | null = null;
  private chronicleInitRaf: number | null = null;

  // Levels Atlas elements
  private atlasProgressPillEl!: HTMLSpanElement;
  private atlasGridEl!: HTMLDivElement;

  // Profile elements
  private profileTotalSoulsEl!: HTMLSpanElement;
  private profileBestSoulsEl!: HTMLSpanElement;
  private profileHighestStageEl!: HTMLSpanElement;
  private profilePowersListEl!: HTMLDivElement;
  private profileShrineHostEl!: HTMLDivElement;

  // Settings elements
  private settingsMuteBtnEl!: HTMLButtonElement;

  // HUD elements
  private lifeGems: HTMLSpanElement[] = [];
  private hpFillEl!: HTMLDivElement;
  private hpTextEl!: HTMLDivElement;
  private flaskPipsEl!: HTMLDivElement;
  private chakramPillEl!: HTMLDivElement;
  private chakramRingEl!: HTMLDivElement;
  private chakramLabelEl!: HTMLSpanElement;
  private goldValEl!: HTMLSpanElement;
  private soulsValEl!: HTMLSpanElement;
  private comboBadgeEl!: HTMLDivElement;
  private regionStageEl!: HTMLSpanElement;
  private regionNameEl!: HTMLSpanElement;
  private objectivePillEl!: HTMLDivElement;

  // Boss HUD elements
  private bossHudEl!: HTMLDivElement;
  private bossNameEl!: HTMLSpanElement;
  private bossTitleEl!: HTMLSpanElement;
  private bossFillEl!: HTMLDivElement;
  private bossHpTextEl!: HTMLDivElement;

  // Mute buttons
  private muteButtons: HTMLButtonElement[] = [];
  private pauseMuteBtnEl!: HTMLButtonElement;

  // Summary elements
  private summaryTitleEl!: HTMLHeadingElement;
  private summarySubtitleEl!: HTMLParagraphElement;
  private summaryKillsEl!: HTMLSpanElement;
  private summaryGoldEl!: HTMLSpanElement;
  private summarySoulsEl!: HTMLSpanElement;
  private summaryTimeEl!: HTMLSpanElement;
  private summaryBossEl!: HTMLSpanElement;
  private summaryPowerCardEl!: HTMLDivElement;
  private summaryPowerNameEl!: HTMLDivElement;
  private summaryPowerDescEl!: HTMLDivElement;
  private reviveAdBtnEl!: HTMLButtonElement;
  private doubleSoulsAdBtnEl!: HTMLButtonElement;
  private summaryShrineHostEl!: HTMLDivElement;

  // State
  private currentPhase: GamePhaseState = 'title';
  private currentSave: SaveData = { ...DEFAULT_SAVE };
  private isMuted = false;
  private doubledSoulsClaimed = false;
  private cleanupListeners: Array<() => void> = [];

  // Touch input state
  private touchState: InputActions = {
    left: false,
    right: false,
    jumpPressed: false,
    jumpHeld: false,
    rollPressed: false,
    attackPressed: false,
    chakramPressed: false,
    healPressed: false,
  };

  constructor(container: HTMLElement, callbacks: UICallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.buildDOM();
    this.setPhase('title', DEFAULT_SAVE);
  }

  private buildDOM(): void {
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'bb-ui-root';

    this.buildTitleScreen();
    this.buildChronicleScreen();
    this.buildLevelsScreen();
    this.buildProfileScreen();
    this.buildSettingsScreen();
    this.buildHudScreen();
    this.buildPauseScreen();
    this.buildSummaryScreen();

    this.rootEl.append(
      this.titleScreenEl,
      this.chronicleScreenEl,
      this.levelsScreenEl,
      this.profileScreenEl,
      this.settingsScreenEl,
      this.hudScreenEl,
      this.pauseScreenEl,
      this.summaryScreenEl
    );
    this.container.replaceChildren(this.rootEl);
    this.syncMuteUI();
  }

  private buildTitleScreen(): void {
    this.titleScreenEl = document.createElement('div');
    this.titleScreenEl.className = 'bb-screen-overlay';

    const topActions = document.createElement('div');
    topActions.className = 'bb-title-top-actions';
    topActions.appendChild(this.createIconMuteButton());

    const card = document.createElement('div');
    card.className = 'bb-panel bb-corner-studs bb-title-card';

    const emblem = document.createElement('div');
    emblem.className = 'bb-title-emblem';
    emblem.textContent = 'Made in India • Kashmir to Kanyakumari';

    const title = document.createElement('h1');
    title.className = 'bb-game-title';
    title.textContent = 'Bharat Blade';

    const subtitle = document.createElement('p');
    subtitle.className = 'bb-region-subtitle';
    subtitle.textContent = 'Kashmir — Snowy Vale';

    this.titleClearedSealEl = document.createElement('div');
    this.titleClearedSealEl.className = 'bb-cleared-seal bb-hidden';
    this.titleClearedSealEl.textContent = '✦ Kashmir: Snowy Vale Liberated ✦';

    const menu = document.createElement('div');
    menu.className = 'bb-title-menu';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'bb-btn bb-btn-primary';
    playBtn.textContent = 'Play — Himalaya Map';
    this.listen(playBtn, 'click', () => this.setPhase('levels'));

    const profileBtn = document.createElement('button');
    profileBtn.type = 'button';
    profileBtn.className = 'bb-btn bb-btn-parchment-outline';
    profileBtn.textContent = 'Profile & Upgrades';
    this.listen(profileBtn, 'click', () => this.setPhase('profile'));

    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'bb-btn bb-btn-parchment-outline';
    settingsBtn.textContent = 'Settings & Story';
    this.listen(settingsBtn, 'click', () => this.setPhase('settings'));

    menu.append(playBtn, profileBtn, settingsBtn);
    card.append(emblem, title, subtitle, this.titleClearedSealEl, menu);
    this.titleScreenEl.append(topActions, card);
  }

  private buildChronicleScreen(): void {
    this.chronicleScreenEl = document.createElement('div');
    this.chronicleScreenEl.className = 'bb-screen-overlay bb-chronicle-overlay bb-hidden';

    const topActions = document.createElement('div');
    topActions.className = 'bb-title-top-actions';
    topActions.appendChild(this.createIconMuteButton());

    const stage = document.createElement('div');
    stage.className = 'bb-chronicle-stage';

    const book = document.createElement('div');
    book.className = 'bb-chronicle-book';

    for (const cls of ['is-tl', 'is-tr', 'is-bl', 'is-br']) {
      const corner = document.createElement('span');
      corner.className = `bb-book-corner ${cls}`;
      corner.setAttribute('aria-hidden', 'true');
      book.appendChild(corner);
    }

    const bookHeader = document.createElement('div');
    bookHeader.className = 'bb-book-header';

    this.chronicleFolioLabelEl = document.createElement('span');
    this.chronicleFolioLabelEl.className = 'bb-book-folio-label';
    this.chronicleFolioLabelEl.textContent = 'Chronicle of Bharat Blade • 1 / 5';

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'bb-btn bb-book-skip-btn';
    skipBtn.textContent = 'Skip Story →';
    this.listen(skipBtn, 'click', () => this.finishChronicle());

    bookHeader.append(this.chronicleFolioLabelEl, skipBtn);

    this.chronicleBookMountEl = document.createElement('div');
    this.chronicleBookMountEl.className = 'bb-pageflip-mount';

    const controls = document.createElement('div');
    controls.className = 'bb-book-controls';

    this.chroniclePrevBtnEl = document.createElement('button');
    this.chroniclePrevBtnEl.type = 'button';
    this.chroniclePrevBtnEl.className = 'bb-btn bb-btn-parchment';
    this.chroniclePrevBtnEl.textContent = '← Prev Page';
    this.listen(this.chroniclePrevBtnEl, 'click', () => {
      this.threeBook?.prevPage();
    });

    const hint = document.createElement('span');
    hint.className = 'bb-book-hint';
    hint.textContent = 'Click left/right side of 3D book or use controls';

    this.chronicleNextBtnEl = document.createElement('button');
    this.chronicleNextBtnEl.type = 'button';
    this.chronicleNextBtnEl.className = 'bb-btn bb-btn-primary';
    this.chronicleNextBtnEl.textContent = 'Next Page →';
    this.listen(this.chronicleNextBtnEl, 'click', () => {
      if (this.isOnLastChronicleSpread()) {
        this.finishChronicle();
      } else {
        this.threeBook?.nextPage();
      }
    });

    controls.append(this.chroniclePrevBtnEl, hint, this.chronicleNextBtnEl);
    book.append(bookHeader, this.chronicleBookMountEl, controls);
    stage.appendChild(book);
    this.chronicleScreenEl.append(topActions, stage);
  }

  private initChronicleBook(): void {
    this.destroyChronicleBook();

    this.threeBook = new ThreeBookFlip({
      mount: this.chronicleBookMountEl,
      onPageChange: () => this.syncChronicleNav(),
    });

    this.syncChronicleNav();
  }

  private destroyChronicleBook(): void {
    if (this.chronicleInitRaf !== null) {
      window.cancelAnimationFrame(this.chronicleInitRaf);
      this.chronicleInitRaf = null;
    }
    if (this.threeBook) {
      try {
        this.threeBook.destroy();
      } catch {
        // ignore if already detached
      }
      this.threeBook = null;
    }
    if (this.chronicleBookMountEl) {
      this.chronicleBookMountEl.replaceChildren();
    }
  }

  private isOnLastChronicleSpread(): boolean {
    if (!this.threeBook) return false;
    return this.threeBook.getCurrentPage() >= this.threeBook.getPageCount() - 1;
  }

  private syncChronicleNav(): void {
    if (!this.threeBook) {
      this.chroniclePrevBtnEl.disabled = true;
      this.chronicleNextBtnEl.textContent = 'Next Page →';
      this.chronicleFolioLabelEl.textContent = 'Chronicle of Bharat Blade • 1 / 3';
      return;
    }

    const total = Math.max(1, this.threeBook.getPageCount());
    const current = Math.max(0, this.threeBook.getCurrentPage());
    const isLast = this.isOnLastChronicleSpread();

    this.chroniclePrevBtnEl.disabled = current <= 0;
    this.chronicleNextBtnEl.textContent = isLast ? 'Enter Himalaya Map →' : 'Next Page →';
    this.chronicleFolioLabelEl.textContent = `Chronicle of Bharat Blade • Scene ${current + 1} / ${total}`;
  }

  private finishChronicle(): void {
    this.callbacks.onMarkStorySeen?.();
    this.setPhase('levels');
  }

  private buildLevelsScreen(): void {
    this.levelsScreenEl = document.createElement('div');
    this.levelsScreenEl.className = 'bb-screen-overlay bb-hidden';

    const topActions = document.createElement('div');
    topActions.className = 'bb-title-top-actions';
    topActions.appendChild(this.createIconMuteButton());

    const panel = document.createElement('div');
    panel.className = 'bb-panel bb-corner-studs bb-atlas-panel';

    const header = document.createElement('div');
    header.className = 'bb-atlas-header';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.className = 'bb-atlas-title';
    title.textContent = 'Himalaya — Kashmir Level Atlas';

    const subtitle = document.createElement('p');
    subtitle.className = 'bb-atlas-subtitle';
    subtitle.textContent = 'Choose an unlocked pass to ride into battle. Defeat Lv 10 to liberate Kashmir.';
    titleWrap.append(title, subtitle);

    this.atlasProgressPillEl = document.createElement('span');
    this.atlasProgressPillEl.className = 'bb-atlas-progress-pill';
    this.atlasProgressPillEl.textContent = 'Unlocked: 1 / 10';

    header.append(titleWrap, this.atlasProgressPillEl);

    this.atlasGridEl = document.createElement('div');
    this.atlasGridEl.className = 'bb-atlas-grid';

    const footer = document.createElement('div');
    footer.className = 'bb-atlas-footer';

    const backHomeBtn = document.createElement('button');
    backHomeBtn.type = 'button';
    backHomeBtn.className = 'bb-btn bb-btn-parchment-outline';
    backHomeBtn.textContent = '← Back to Home';
    this.listen(backHomeBtn, 'click', () => this.setPhase('title'));

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'bb-btn bb-btn-parchment';
    replayBtn.textContent = 'Replay Chronicle Story';
    this.listen(replayBtn, 'click', () => this.setPhase('chronicle'));

    footer.append(backHomeBtn, replayBtn);
    panel.append(header, this.atlasGridEl, footer);
    this.levelsScreenEl.append(topActions, panel);
  }

  private renderAtlasLevels(save: SaveData): void {
    const highest = Math.max(1, Math.min(10, save.highestUnlockedStage || 1));
    this.atlasProgressPillEl.textContent = save.kashmirCleared
      ? 'Kashmir Liberated • 10 / 10'
      : `Unlocked: ${highest} / 10`;

    const cards: HTMLButtonElement[] = [];

    for (let i = 0; i < KASHMIR_STAGE_NAMES.length; i++) {
      const stageNum = i + 1;
      const stageName = KASHMIR_STAGE_NAMES[i];
      const isUnlocked = stageNum <= highest;
      const isBoss = stageNum === 10;
      const isCurrentFrontier = isUnlocked && stageNum === highest && !save.kashmirCleared;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = [
        'bb-atlas-node',
        isUnlocked ? 'is-unlocked' : 'is-locked',
        isBoss ? 'is-boss' : '',
        isCurrentFrontier ? 'is-frontier' : '',
      ]
        .filter(Boolean)
        .join(' ');
      btn.disabled = !isUnlocked;

      const topRow = document.createElement('div');
      topRow.className = 'bb-atlas-node-top';

      const numBadge = document.createElement('span');
      numBadge.className = 'bb-atlas-stage-num';
      numBadge.textContent = `LVL ${String(stageNum).padStart(2, '0')}`;
      topRow.appendChild(numBadge);

      if (isBoss) {
        const bossBadge = document.createElement('span');
        bossBadge.className = 'bb-atlas-boss-badge';
        bossBadge.textContent = 'MAIN BOSS: Mahabali Shishira';
        topRow.appendChild(bossBadge);
      } else if (!isUnlocked) {
        const lockIcon = document.createElement('span');
        lockIcon.className = 'bb-atlas-lock-icon';
        lockIcon.innerHTML = ICON_BRASS_LOCK;
        topRow.appendChild(lockIcon);
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'bb-atlas-stage-name';
      nameEl.textContent = stageName;

      const statusEl = document.createElement('div');
      statusEl.className = 'bb-atlas-stage-status';
      if (!isUnlocked) {
        statusEl.textContent = 'Locked Pass';
      } else if (isCurrentFrontier) {
        statusEl.textContent = isBoss ? 'Challenge Boss →' : 'Active Frontier →';
      } else {
        statusEl.textContent = isBoss ? 'Challenge Boss →' : 'Ride Out →';
      }

      btn.append(topRow, nameEl, statusEl);

      if (isUnlocked) {
        btn.addEventListener('click', () => {
          this.callbacks.onStartGame(stageNum);
        });
      }

      cards.push(btn);
    }

    this.atlasGridEl.replaceChildren(...cards);
  }

  private buildProfileScreen(): void {
    this.profileScreenEl = document.createElement('div');
    this.profileScreenEl.className = 'bb-screen-overlay bb-hidden';

    const topActions = document.createElement('div');
    topActions.className = 'bb-title-top-actions';
    topActions.appendChild(this.createIconMuteButton());

    const card = document.createElement('div');
    card.className = 'bb-panel bb-corner-studs bb-subpage-card';

    const header = document.createElement('div');
    header.className = 'bb-subpage-header';

    const titleGroup = document.createElement('div');
    const kicker = document.createElement('div');
    kicker.className = 'bb-subpage-kicker';
    kicker.textContent = 'Veer • Phase I';
    const title = document.createElement('h2');
    title.className = 'bb-subpage-title';
    title.textContent = 'Profile & Agni Upgrades';
    titleGroup.append(kicker, title);

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'bb-btn bb-btn-parchment-outline';
    backBtn.textContent = '← Back to Home';
    this.listen(backBtn, 'click', () => this.setPhase('title'));

    header.append(titleGroup, backBtn);

    const statsGrid = document.createElement('div');
    statsGrid.className = 'bb-profile-stats-grid';

    this.profileTotalSoulsEl = this.createProfileStatCard(statsGrid, 'Total Souls');
    this.profileBestSoulsEl = this.createProfileStatCard(statsGrid, 'Best Souls');
    this.profileHighestStageEl = this.createProfileStatCard(statsGrid, 'Highest Stage');

    const powersPanel = document.createElement('div');
    powersPanel.className = 'bb-powers-panel';
    const powersTitle = document.createElement('div');
    powersTitle.className = 'bb-powers-panel-title';
    powersTitle.textContent = 'Unlocked Powers';
    this.profilePowersListEl = document.createElement('div');
    this.profilePowersListEl.className = 'bb-powers-list';
    powersPanel.append(powersTitle, this.profilePowersListEl);

    this.profileShrineHostEl = document.createElement('div');

    card.append(header, statsGrid, powersPanel, this.profileShrineHostEl);
    this.profileScreenEl.append(topActions, card);
  }

  private createProfileStatCard(parent: HTMLElement, label: string): HTMLSpanElement {
    const box = document.createElement('div');
    box.className = 'bb-profile-stat';

    const labelEl = document.createElement('span');
    labelEl.className = 'bb-profile-stat-label';
    labelEl.textContent = label;

    const valEl = document.createElement('span');
    valEl.className = 'bb-profile-stat-value';
    valEl.textContent = '0';

    box.append(labelEl, valEl);
    parent.appendChild(box);
    return valEl;
  }

  private renderProfilePage(save: SaveData): void {
    this.profileTotalSoulsEl.innerHTML = `${ICON_SOUL} <span>${save.totalSouls}</span>`;
    this.profileBestSoulsEl.innerHTML = `${ICON_SOUL} <span>${save.bestSouls}</span>`;
    const highest = Math.max(1, Math.min(10, save.highestUnlockedStage || 1));
    this.profileHighestStageEl.textContent = `${highest} / 10`;

    const unlocked = Array.isArray(save.unlockedPowers) ? save.unlockedPowers : [];
    const badges: HTMLElement[] = [];

    if (unlocked.length > 0) {
      for (const powerId of unlocked) {
        const badge = document.createElement('div');
        badge.className = 'bb-power-badge';
        const label = POWER_LABELS[powerId] ?? powerId;
        badge.innerHTML = `${ICON_FROST_LOTUS} <span>${label}</span>`;
        badges.push(badge);
      }
    } else {
      const locked = document.createElement('div');
      locked.className = 'bb-power-badge is-locked';
      locked.textContent = 'Frost-Lotus Chakram — Defeat Mahabali Shishira (Lv 10) to unlock';
      badges.push(locked);
    }

    this.profilePowersListEl.replaceChildren(...badges);
    this.renderShrineInto(this.profileShrineHostEl, save);
  }

  private buildSettingsScreen(): void {
    this.settingsScreenEl = document.createElement('div');
    this.settingsScreenEl.className = 'bb-screen-overlay bb-hidden';

    const topActions = document.createElement('div');
    topActions.className = 'bb-title-top-actions';
    topActions.appendChild(this.createIconMuteButton());

    const card = document.createElement('div');
    card.className = 'bb-panel bb-corner-studs bb-subpage-card';

    const header = document.createElement('div');
    header.className = 'bb-subpage-header';

    const titleGroup = document.createElement('div');
    const kicker = document.createElement('div');
    kicker.className = 'bb-subpage-kicker';
    kicker.textContent = 'Options & Lore';
    const title = document.createElement('h2');
    title.className = 'bb-subpage-title';
    title.textContent = 'Settings & Story';
    titleGroup.append(kicker, title);

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'bb-btn bb-btn-parchment-outline';
    backBtn.textContent = '← Back to Home';
    this.listen(backBtn, 'click', () => this.setPhase('title'));

    header.append(titleGroup, backBtn);

    // Audio section
    const audioSec = document.createElement('div');
    audioSec.className = 'bb-settings-section';
    const audioTitle = document.createElement('div');
    audioTitle.className = 'bb-settings-section-title';
    audioTitle.textContent = 'Audio';

    const audioRow = document.createElement('div');
    audioRow.className = 'bb-settings-row';
    const audioDesc = document.createElement('span');
    audioDesc.className = 'bb-settings-desc';
    audioDesc.textContent = 'Toggle sound effects and Himalayan ambience.';

    this.settingsMuteBtnEl = document.createElement('button');
    this.settingsMuteBtnEl.type = 'button';
    this.settingsMuteBtnEl.className = 'bb-btn bb-btn-parchment';
    this.listen(this.settingsMuteBtnEl, 'click', () => this.callbacks.onToggleMute());

    audioRow.append(audioDesc, this.settingsMuteBtnEl);
    audioSec.append(audioTitle, audioRow);

    // Controls Reference section
    const controlsSec = document.createElement('div');
    controlsSec.className = 'bb-settings-section';
    const controlsTitle = document.createElement('div');
    controlsTitle.className = 'bb-settings-section-title';
    controlsTitle.textContent = 'Controls Reference';

    const controlsGrid = document.createElement('div');
    controlsGrid.className = 'bb-controls-grid';

    const bindings: Array<[string, string]> = [
      ['Move Left / Right', 'A / D'],
      ['Jump / Double Jump', 'W / Space'],
      ['Dodge Roll', 'Shift'],
      ['Talwar Strike', 'J'],
      ['Chakram Throw', 'K'],
      ['Drink Amrit Flask', 'Q'],
      ['Pause Expedition', 'Esc'],
    ];

    for (const [action, key] of bindings) {
      const item = document.createElement('div');
      item.className = 'bb-control-item';
      const label = document.createElement('span');
      label.textContent = action;
      const kbd = document.createElement('kbd');
      kbd.textContent = key;
      item.append(label, kbd);
      controlsGrid.appendChild(item);
    }

    controlsSec.append(controlsTitle, controlsGrid);

    // Story section
    const storySec = document.createElement('div');
    storySec.className = 'bb-settings-section';
    const storyTitle = document.createElement('div');
    storyTitle.className = 'bb-settings-section-title';
    storyTitle.textContent = 'Chronicle Book';

    const storyRow = document.createElement('div');
    storyRow.className = 'bb-settings-row';
    const storyDesc = document.createElement('span');
    storyDesc.className = 'bb-settings-desc';
    storyDesc.textContent = 'Revisit the illustrated chronicle of Kashmir and Veer’s oath.';

    const replayStoryBtn = document.createElement('button');
    replayStoryBtn.type = 'button';
    replayStoryBtn.className = 'bb-btn bb-btn-primary';
    replayStoryBtn.textContent = 'Replay Chronicle Story';
    this.listen(replayStoryBtn, 'click', () => this.setPhase('chronicle'));

    storyRow.append(storyDesc, replayStoryBtn);
    storySec.append(storyTitle, storyRow);

    card.append(header, audioSec, controlsSec, storySec);
    this.settingsScreenEl.append(topActions, card);
  }

  private buildHudScreen(): void {
    this.hudScreenEl = document.createElement('div');
    this.hudScreenEl.className = 'bb-hud bb-hidden';

    // Top-left cluster
    const topLeft = document.createElement('div');
    topLeft.className = 'bb-hud-top-left';

    // 3 Lives (Prana Gems)
    const livesRow = document.createElement('div');
    livesRow.className = 'bb-lives-row';
    livesRow.title = 'Prana Gems (Lives Remaining)';
    const livesLabel = document.createElement('span');
    livesLabel.className = 'bb-lives-label';
    livesLabel.textContent = 'Prana';
    const livesGemsWrap = document.createElement('div');
    livesGemsWrap.className = 'bb-lives-gems';
    this.lifeGems = [];
    for (let i = 0; i < 3; i++) {
      const gem = document.createElement('span');
      gem.className = 'bb-prana-gem is-active';
      gem.dataset.life = String(i);
      gem.setAttribute('aria-label', `Prana Gem ${i + 1}`);
      livesGemsWrap.appendChild(gem);
      this.lifeGems.push(gem);
    }
    livesRow.append(livesLabel, livesGemsWrap);

    const hpFrame = document.createElement('div');
    hpFrame.className = 'bb-hp-frame';
    const hpTrack = document.createElement('div');
    hpTrack.className = 'bb-hp-track';
    this.hpFillEl = document.createElement('div');
    this.hpFillEl.className = 'bb-hp-fill';
    this.hpTextEl = document.createElement('div');
    this.hpTextEl.className = 'bb-hp-text';
    this.hpTextEl.textContent = '100 / 100';
    hpTrack.append(this.hpFillEl, this.hpTextEl);
    hpFrame.appendChild(hpTrack);

    const resources = document.createElement('div');
    resources.className = 'bb-hud-resources';

    // Amrit Flasks
    const flaskPill = document.createElement('div');
    flaskPill.className = 'bb-pill';
    flaskPill.title = 'Amrit Flasks (Q)';
    const flaskLabel = document.createElement('span');
    flaskLabel.textContent = 'Amrit';
    this.flaskPipsEl = document.createElement('div');
    this.flaskPipsEl.className = 'bb-flask-pips';
    const flaskKey = document.createElement('span');
    flaskKey.className = 'bb-key-tag';
    flaskKey.textContent = 'Q';
    flaskPill.append(flaskLabel, this.flaskPipsEl, flaskKey);

    // Chakram readiness
    this.chakramPillEl = document.createElement('div');
    this.chakramPillEl.className = 'bb-pill bb-chakram-pill is-ready';
    this.chakramPillEl.title = 'Chakram Throw (K)';
    this.chakramRingEl = document.createElement('div');
    this.chakramRingEl.className = 'bb-chakram-ring';
    this.chakramLabelEl = document.createElement('span');
    this.chakramLabelEl.className = 'bb-chakram-label';
    this.chakramLabelEl.textContent = 'Chakram';
    const chakramKey = document.createElement('span');
    chakramKey.className = 'bb-key-tag';
    chakramKey.textContent = 'K';
    this.chakramPillEl.append(this.chakramRingEl, this.chakramLabelEl, chakramKey);

    // Gold
    const goldPill = document.createElement('div');
    goldPill.className = 'bb-pill';
    goldPill.innerHTML = ICON_COIN;
    this.goldValEl = document.createElement('span');
    this.goldValEl.className = 'bb-gold-val';
    this.goldValEl.textContent = '0';
    goldPill.appendChild(this.goldValEl);

    // Souls
    const soulsPill = document.createElement('div');
    soulsPill.className = 'bb-pill';
    soulsPill.innerHTML = ICON_SOUL;
    this.soulsValEl = document.createElement('span');
    this.soulsValEl.className = 'bb-souls-val';
    this.soulsValEl.textContent = '0';
    soulsPill.appendChild(this.soulsValEl);

    resources.append(flaskPill, this.chakramPillEl, goldPill, soulsPill);

    this.comboBadgeEl = document.createElement('div');
    this.comboBadgeEl.className = 'bb-combo-badge bb-hidden';
    this.comboBadgeEl.textContent = '2× HIT';

    topLeft.append(livesRow, hpFrame, resources, this.comboBadgeEl);

    // Top-right cluster
    const topRight = document.createElement('div');
    topRight.className = 'bb-hud-top-right';

    const regionStack = document.createElement('div');
    regionStack.className = 'bb-region-stack';

    const regionBadge = document.createElement('div');
    regionBadge.className = 'bb-region-badge';

    this.regionStageEl = document.createElement('span');
    this.regionStageEl.className = 'bb-region-stage';
    this.regionStageEl.textContent = 'KASHMIR • LVL 1 / 10';

    this.regionNameEl = document.createElement('span');
    this.regionNameEl.className = 'bb-region-name';
    this.regionNameEl.textContent = 'Snowy Vale';

    regionBadge.append(this.regionStageEl, this.regionNameEl);

    this.objectivePillEl = document.createElement('div');
    this.objectivePillEl.className = 'bb-objective-pill';
    this.objectivePillEl.textContent = 'Defeat Gatekeeper →';

    regionStack.append(regionBadge, this.objectivePillEl);

    const muteBtn = this.createIconMuteButton();

    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'bb-icon-btn';
    pauseBtn.setAttribute('aria-label', 'Pause Game');
    pauseBtn.title = 'Pause (Esc)';
    pauseBtn.innerHTML = ICON_PAUSE;
    this.listen(pauseBtn, 'click', () => {
      this.callbacks.onPause?.();
    });

    topRight.append(regionStack, muteBtn, pauseBtn);

    // Bottom-center Boss HUD
    this.bossHudEl = document.createElement('div');
    this.bossHudEl.className = 'bb-boss-hud bb-hidden';

    const bossHeader = document.createElement('div');
    bossHeader.className = 'bb-boss-header';
    this.bossNameEl = document.createElement('span');
    this.bossNameEl.className = 'bb-boss-name';
    this.bossNameEl.textContent = 'Mahabali Shishira';
    this.bossTitleEl = document.createElement('span');
    this.bossTitleEl.className = 'bb-boss-title';
    this.bossTitleEl.textContent = 'Lord of the Frozen Vale';
    bossHeader.append(this.bossNameEl, this.bossTitleEl);

    const bossTrack = document.createElement('div');
    bossTrack.className = 'bb-boss-track';
    this.bossFillEl = document.createElement('div');
    this.bossFillEl.className = 'bb-boss-fill';
    this.bossHpTextEl = document.createElement('div');
    this.bossHpTextEl.className = 'bb-boss-hp-text';
    bossTrack.append(this.bossFillEl, this.bossHpTextEl);

    this.bossHudEl.append(bossHeader, bossTrack);

    // Bottom-left Desktop Keybind Strip
    const keybindStrip = document.createElement('div');
    keybindStrip.className = 'bb-keybind-strip';
    keybindStrip.innerHTML = [
      '<span><strong>A/D</strong> Move</span>',
      '<span><strong>W/Space</strong> Jump</span>',
      '<span><strong>Shift</strong> Roll</span>',
      '<span><strong>J</strong> Talwar</span>',
      '<span><strong>K</strong> Chakram</span>',
      '<span><strong>Q</strong> Amrit</span>',
      '<span><strong>Esc</strong> Pause</span>',
    ].join('');

    // Mobile Touch Controls
    const touchControls = this.buildTouchControls();

    this.hudScreenEl.append(
      topLeft,
      topRight,
      this.bossHudEl,
      keybindStrip,
      touchControls
    );
  }

  private buildTouchControls(): HTMLDivElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'bb-touch-controls';

    const leftPad = document.createElement('div');
    leftPad.className = 'bb-touch-pad-left';

    leftPad.append(
      this.createTouchHoldButton('◀', 'Move Left', (active) => {
        this.touchState.left = active;
      }),
      this.createTouchHoldButton('▶', 'Move Right', (active) => {
        this.touchState.right = active;
      })
    );

    const rightPad = document.createElement('div');
    rightPad.className = 'bb-touch-pad-right';

    rightPad.append(
      this.createTouchActionButton('Chakram', 'Throw Chakram', false, () => {
        this.touchState.chakramPressed = true;
      }),
      this.createTouchActionButton('Amrit', 'Drink Amrit', false, () => {
        this.touchState.healPressed = true;
      }),
      this.createTouchHoldButton('Jump', 'Jump', (active) => {
        if (active && !this.touchState.jumpHeld) {
          this.touchState.jumpPressed = true;
        }
        this.touchState.jumpHeld = active;
      }),
      this.createTouchActionButton('Roll', 'Dodge Roll', false, () => {
        this.touchState.rollPressed = true;
      }),
      this.createTouchActionButton('Talwar', 'Talwar Strike', true, () => {
        this.touchState.attackPressed = true;
      })
    );

    wrapper.append(leftPad, rightPad);
    return wrapper;
  }

  private createTouchHoldButton(
    label: string,
    ariaLabel: string,
    onToggle: (active: boolean) => void
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bb-touch-btn';
    btn.setAttribute('aria-label', ariaLabel);
    btn.textContent = label;

    const release = (e: Event): void => {
      e.preventDefault();
      btn.classList.remove('is-active');
      onToggle(false);
    };

    this.listen(btn, 'pointerdown', (e) => {
      e.preventDefault();
      btn.classList.add('is-active');
      onToggle(true);
    });
    this.listen(btn, 'pointerup', release);
    this.listen(btn, 'pointercancel', release);
    this.listen(btn, 'pointerleave', release);

    return btn;
  }

  private createTouchActionButton(
    label: string,
    ariaLabel: string,
    isPrimary: boolean,
    onPress: () => void
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isPrimary ? 'bb-touch-btn bb-touch-btn-attack' : 'bb-touch-btn';
    btn.setAttribute('aria-label', ariaLabel);
    btn.textContent = label;

    const release = (e: Event): void => {
      e.preventDefault();
      btn.classList.remove('is-active');
    };

    this.listen(btn, 'pointerdown', (e) => {
      e.preventDefault();
      btn.classList.add('is-active');
      onPress();
    });
    this.listen(btn, 'pointerup', release);
    this.listen(btn, 'pointercancel', release);
    this.listen(btn, 'pointerleave', release);

    return btn;
  }

  private buildPauseScreen(): void {
    this.pauseScreenEl = document.createElement('div');
    this.pauseScreenEl.className = 'bb-screen-overlay bb-hidden';

    const card = document.createElement('div');
    card.className = 'bb-panel bb-corner-studs bb-modal-card';

    const kicker = document.createElement('div');
    kicker.className = 'bb-kicker';
    kicker.textContent = 'Vale of Harud';

    const title = document.createElement('h2');
    title.className = 'bb-modal-title';
    title.textContent = 'Expedition Paused';

    const actions = document.createElement('div');
    actions.className = 'bb-pause-actions';

    const resumeBtn = document.createElement('button');
    resumeBtn.type = 'button';
    resumeBtn.className = 'bb-btn bb-btn-primary';
    resumeBtn.textContent = 'Resume';
    this.listen(resumeBtn, 'click', () => this.callbacks.onResume());

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'bb-btn';
    restartBtn.textContent = 'Restart Level';
    this.listen(restartBtn, 'click', () => this.callbacks.onRestart());

    const mapBtn = document.createElement('button');
    mapBtn.type = 'button';
    mapBtn.className = 'bb-btn';
    mapBtn.textContent = 'Himalaya Map (Levels)';
    this.listen(mapBtn, 'click', () => this.callbacks.onOpenMap?.());

    this.pauseMuteBtnEl = document.createElement('button');
    this.pauseMuteBtnEl.type = 'button';
    this.pauseMuteBtnEl.className = 'bb-btn';
    this.listen(this.pauseMuteBtnEl, 'click', () => this.callbacks.onToggleMute());

    actions.append(resumeBtn, restartBtn, mapBtn, this.pauseMuteBtnEl);
    card.append(kicker, title, actions);
    this.pauseScreenEl.appendChild(card);
  }

  private buildSummaryScreen(): void {
    this.summaryScreenEl = document.createElement('div');
    this.summaryScreenEl.className = 'bb-screen-overlay bb-hidden';

    const card = document.createElement('div');
    card.className = 'bb-panel bb-corner-studs bb-modal-card';

    const kicker = document.createElement('div');
    kicker.className = 'bb-kicker';
    kicker.textContent = 'Phase I • Kashmir';

    this.summaryTitleEl = document.createElement('h2');
    this.summaryTitleEl.className = 'bb-modal-title';

    this.summarySubtitleEl = document.createElement('p');
    this.summarySubtitleEl.className = 'bb-modal-subtitle';

    const grid = document.createElement('div');
    grid.className = 'bb-summary-grid';

    this.summaryKillsEl = this.createStatCell(grid, 'Foes Vanquished');
    this.summaryTimeEl = this.createStatCell(grid, 'Time');
    this.summaryGoldEl = this.createStatCell(grid, 'Gold Plundered');
    this.summarySoulsEl = this.createStatCell(grid, 'Souls Harvested');
    this.summaryBossEl = this.createStatCell(grid, 'Mahabali Shishira', true);

    this.summaryPowerCardEl = document.createElement('div');
    this.summaryPowerCardEl.className = 'bb-power-unlock-card bb-hidden';

    const powerKicker = document.createElement('div');
    powerKicker.className = 'bb-power-unlock-kicker';
    powerKicker.textContent = '✦ NEW POWER UNLOCKED ✦';

    const powerBody = document.createElement('div');
    powerBody.className = 'bb-power-unlock-body';

    const powerIcon = document.createElement('div');
    powerIcon.className = 'bb-power-unlock-icon';
    powerIcon.innerHTML = ICON_FROST_LOTUS;

    const powerText = document.createElement('div');
    this.summaryPowerNameEl = document.createElement('div');
    this.summaryPowerNameEl.className = 'bb-power-unlock-name';
    this.summaryPowerDescEl = document.createElement('div');
    this.summaryPowerDescEl.className = 'bb-power-unlock-desc';
    powerText.append(this.summaryPowerNameEl, this.summaryPowerDescEl);

    powerBody.append(powerIcon, powerText);
    this.summaryPowerCardEl.append(powerKicker, powerBody);

    const rewardRow = document.createElement('div');
    rewardRow.className = 'bb-reward-row';

    this.reviveAdBtnEl = document.createElement('button');
    this.reviveAdBtnEl.type = 'button';
    this.reviveAdBtnEl.className = 'bb-btn bb-btn-reward';
    this.reviveAdBtnEl.textContent = 'Revive Once (Ad)';
    this.listen(this.reviveAdBtnEl, 'click', () => this.callbacks.onReviveWithAd());

    this.doubleSoulsAdBtnEl = document.createElement('button');
    this.doubleSoulsAdBtnEl.type = 'button';
    this.doubleSoulsAdBtnEl.className = 'bb-btn bb-btn-reward';
    this.doubleSoulsAdBtnEl.textContent = '2× Souls (Ad)';
    this.listen(this.doubleSoulsAdBtnEl, 'click', () => {
      if (this.doubledSoulsClaimed) return;
      this.doubledSoulsClaimed = true;
      this.doubleSoulsAdBtnEl.disabled = true;
      this.doubleSoulsAdBtnEl.textContent = '2× Souls Claimed';
      this.callbacks.onDoubleSoulsWithAd();
    });

    rewardRow.append(this.reviveAdBtnEl, this.doubleSoulsAdBtnEl);

    this.summaryShrineHostEl = document.createElement('div');

    const footer = document.createElement('div');
    footer.className = 'bb-summary-footer';
    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'bb-btn bb-btn-primary';
    restartBtn.textContent = 'Ride Again';
    this.listen(restartBtn, 'click', () => this.callbacks.onRestart());
    footer.appendChild(restartBtn);

    card.append(
      kicker,
      this.summaryTitleEl,
      this.summarySubtitleEl,
      grid,
      this.summaryPowerCardEl,
      rewardRow,
      this.summaryShrineHostEl,
      footer
    );
    this.summaryScreenEl.appendChild(card);
  }

  private createStatCell(parent: HTMLElement, label: string, wide = false): HTMLSpanElement {
    const cell = document.createElement('div');
    cell.className = wide ? 'bb-stat-cell is-wide' : 'bb-stat-cell';

    const labelEl = document.createElement('span');
    labelEl.className = 'bb-stat-label';
    labelEl.textContent = label;

    const valEl = document.createElement('span');
    valEl.className = 'bb-stat-value';
    valEl.textContent = '0';

    cell.append(labelEl, valEl);
    parent.appendChild(cell);
    return valEl;
  }

  private renderShrineInto(host: HTMLElement, save: SaveData): void {
    const box = document.createElement('div');
    box.className = 'bb-shrine-box';

    const header = document.createElement('div');
    header.className = 'bb-shrine-header';

    const title = document.createElement('span');
    title.className = 'bb-shrine-title';
    title.textContent = 'Agni Upgrade Shrine';

    const wallet = document.createElement('span');
    wallet.className = 'bb-souls-wallet';
    wallet.innerHTML = `${ICON_SOUL} <span>${save.totalSouls} Souls</span>`;

    header.append(title, wallet);

    const grid = document.createElement('div');
    grid.className = 'bb-upgrade-grid';

    const hpCost = getHpUpgradeCost(save.bonusMaxHpLevel);
    const dmgCost = getDamageUpgradeCost(save.bonusDamageLevel);

    grid.append(
      this.createUpgradeCard(
        'Prana Vitality',
        `Lv.${save.bonusMaxHpLevel} (+${save.bonusMaxHpLevel * 20} Max HP)`,
        hpCost,
        save.totalSouls >= hpCost,
        () => this.callbacks.onUpgradeHp()
      ),
      this.createUpgradeCard(
        'Talwar Mastery',
        `Lv.${save.bonusDamageLevel} (+${save.bonusDamageLevel * 15}% Damage)`,
        dmgCost,
        save.totalSouls >= dmgCost,
        () => this.callbacks.onUpgradeDamage()
      )
    );

    box.append(header, grid);
    host.replaceChildren(box);
  }

  private createUpgradeCard(
    name: string,
    meta: string,
    cost: number,
    canAfford: boolean,
    onUpgrade: () => void
  ): HTMLDivElement {
    const card = document.createElement('div');
    card.className = 'bb-upgrade-item';

    const top = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'bb-upgrade-name';
    nameEl.textContent = name;
    const metaEl = document.createElement('div');
    metaEl.className = 'bb-upgrade-meta';
    metaEl.textContent = meta;
    top.append(nameEl, metaEl);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bb-btn bb-upgrade-btn';
    btn.disabled = !canAfford;
    btn.textContent = `Forge (${cost} Souls)`;
    btn.addEventListener('click', onUpgrade);

    card.append(top, btn);
    return card;
  }

  private createIconMuteButton(): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bb-icon-btn';
    btn.setAttribute('aria-label', 'Toggle Audio');
    btn.title = 'Toggle Mute';
    this.listen(btn, 'click', () => this.callbacks.onToggleMute());
    this.muteButtons.push(btn);
    return btn;
  }

  private syncMuteUI(): void {
    const icon = this.isMuted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    const label = this.isMuted ? 'Unmute Audio' : 'Mute Audio';
    for (const btn of this.muteButtons) {
      btn.innerHTML = icon;
      btn.setAttribute('aria-label', label);
    }
    const text = this.isMuted ? 'Audio: Muted' : 'Audio: On';
    if (this.pauseMuteBtnEl) {
      this.pauseMuteBtnEl.textContent = text;
    }
    if (this.settingsMuteBtnEl) {
      this.settingsMuteBtnEl.textContent = text;
    }
  }

  private resetTouchState(): void {
    this.touchState.left = false;
    this.touchState.right = false;
    this.touchState.jumpHeld = false;
    this.touchState.jumpPressed = false;
    this.touchState.rollPressed = false;
    this.touchState.attackPressed = false;
    this.touchState.chakramPressed = false;
    this.touchState.healPressed = false;
  }

  private listen<K extends keyof HTMLElementEventMap>(
    el: HTMLElement,
    type: K,
    handler: (ev: HTMLElementEventMap[K]) => void
  ): void {
    el.addEventListener(type, handler);
    this.cleanupListeners.push(() => el.removeEventListener(type, handler));
  }

  // ---------- Public API ----------

  setPhase(phase: GamePhaseState, saveData?: SaveData): void {
    this.currentPhase = phase;
    if (saveData) {
      this.currentSave = saveData;
    }

    if (phase === 'title' || phase === 'playing') {
      this.doubledSoulsClaimed = false;
    }

    if (phase !== 'playing') {
      this.resetTouchState();
    }

    if (phase !== 'chronicle') {
      this.destroyChronicleBook();
    }

    this.titleScreenEl.classList.toggle('bb-hidden', phase !== 'title');
    this.chronicleScreenEl.classList.toggle('bb-hidden', phase !== 'chronicle');
    this.levelsScreenEl.classList.toggle('bb-hidden', phase !== 'levels');
    this.profileScreenEl.classList.toggle('bb-hidden', phase !== 'profile');
    this.settingsScreenEl.classList.toggle('bb-hidden', phase !== 'settings');
    this.hudScreenEl.classList.toggle('bb-hidden', phase !== 'playing');
    this.pauseScreenEl.classList.toggle('bb-hidden', phase !== 'paused');
    this.summaryScreenEl.classList.toggle(
      'bb-hidden',
      phase !== 'gameover' && phase !== 'victory'
    );

    if (phase === 'title') {
      this.titleClearedSealEl.classList.toggle('bb-hidden', !this.currentSave.kashmirCleared);
    } else if (phase === 'chronicle') {
      // Initialize PageFlip after chronicleScreenEl is visible so it measures non-zero dimensions
      this.chronicleInitRaf = window.requestAnimationFrame(() => {
        this.chronicleInitRaf = null;
        if (this.currentPhase === 'chronicle') {
          this.initChronicleBook();
        }
      });
    } else if (phase === 'levels') {
      this.renderAtlasLevels(this.currentSave);
    } else if (phase === 'profile') {
      this.renderProfilePage(this.currentSave);
    } else if (phase === 'settings') {
      this.syncMuteUI();
    } else if (phase === 'gameover' || phase === 'victory') {
      this.renderShrineInto(this.summaryShrineHostEl, this.currentSave);
    }
  }

  refreshSave(saveData: SaveData): void {
    this.currentSave = saveData;
    this.titleClearedSealEl.classList.toggle('bb-hidden', !saveData.kashmirCleared);
    this.renderProfilePage(saveData);
    this.renderAtlasLevels(saveData);
    if (this.currentPhase === 'gameover' || this.currentPhase === 'victory') {
      this.renderShrineInto(this.summaryShrineHostEl, saveData);
    }
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.syncMuteUI();
  }

  updateHud(stats: PlayerStats): void {
    const maxLives = Math.max(1, stats.maxLives || 3);
    for (let i = 0; i < this.lifeGems.length; i++) {
      const gem = this.lifeGems[i];
      const isActive = i < stats.lives;
      gem.classList.toggle('bb-hidden', i >= maxLives);
      gem.classList.toggle('is-active', isActive);
      gem.classList.toggle('is-lost', !isActive);
    }

    const safeMaxHp = Math.max(1, stats.maxHp);
    const safeHp = Math.max(0, Math.min(safeMaxHp, Math.ceil(stats.hp)));
    const hpPct = (safeHp / safeMaxHp) * 100;

    this.hpFillEl.style.width = `${hpPct.toFixed(1)}%`;
    this.hpTextEl.textContent = `${safeHp} / ${safeMaxHp}`;

    // Flask pips
    const maxFlasks = Math.max(0, stats.maxFlasks);
    if (this.flaskPipsEl.childElementCount !== maxFlasks) {
      this.flaskPipsEl.replaceChildren();
      for (let i = 0; i < maxFlasks; i++) {
        const pip = document.createElement('span');
        pip.className = 'bb-flask-pip';
        this.flaskPipsEl.appendChild(pip);
      }
    }
    const pips = this.flaskPipsEl.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('is-full', i < stats.flasks);
    }

    // Chakram readiness (0 = ready, 1 = just used)
    const clampedRatio = Math.max(0, Math.min(1, stats.chakramCooldownRatio));
    const readyPct = Math.round((1 - clampedRatio) * 100);
    const isReady = clampedRatio <= 0.01;
    this.chakramRingEl.style.setProperty('--chakram-pct', `${readyPct}%`);
    this.chakramPillEl.classList.toggle('is-ready', isReady);
    this.chakramLabelEl.textContent = isReady ? 'Ready' : `${readyPct}%`;

    this.goldValEl.textContent = String(stats.gold);
    this.soulsValEl.textContent = String(stats.souls);

    if (stats.comboCount >= 2) {
      this.comboBadgeEl.classList.remove('bb-hidden');
      this.comboBadgeEl.textContent = `${stats.comboCount}× HIT`;
    } else {
      this.comboBadgeEl.classList.add('bb-hidden');
    }

    const stage = Math.max(1, stats.stage);
    const maxStages = Math.max(stage, stats.maxStages);
    this.regionStageEl.textContent = `KASHMIR • LVL ${stage} / ${maxStages}`;
    this.regionNameEl.textContent = stats.stageName;

    const isBossStage = stage === 10;
    const isGateOpen = !isBossStage && stats.gateOpen;
    this.objectivePillEl.classList.toggle('is-boss', isBossStage);
    this.objectivePillEl.classList.toggle('is-gate-open', isGateOpen);

    if (isBossStage) {
      this.objectivePillEl.textContent = 'Defeat Mahabali Shishira';
    } else if (isGateOpen) {
      this.objectivePillEl.textContent = 'Shrine Gate Open →';
    } else {
      this.objectivePillEl.textContent = 'Defeat Gatekeeper →';
    }
  }

  updateBossHud(boss: BossHudState): void {
    this.bossHudEl.classList.toggle('bb-hidden', !boss.active);
    if (!boss.active) return;

    const safeMax = Math.max(1, boss.maxHp);
    const safeHp = Math.max(0, Math.min(safeMax, Math.ceil(boss.hp)));
    const pct = (safeHp / safeMax) * 100;

    this.bossNameEl.textContent = boss.name;
    this.bossTitleEl.textContent = boss.title;
    this.bossFillEl.style.width = `${pct.toFixed(1)}%`;
    this.bossHpTextEl.textContent = `${safeHp} / ${safeMax}`;
  }

  showSummary(summary: RunSummary, save: SaveData, isVictory: boolean): void {
    this.currentSave = save;
    this.setPhase(isVictory ? 'victory' : 'gameover', save);

    this.summaryTitleEl.textContent = isVictory
      ? 'Kashmir Cleared'
      : 'Fallen in the Vale';
    this.summaryTitleEl.className = isVictory
      ? 'bb-modal-title is-victory'
      : 'bb-modal-title is-defeat';

    this.summarySubtitleEl.textContent = isVictory
      ? 'Next Stop: Himachal & Punjab'
      : 'The frost claims another blade — temper your spirit and rise again.';

    this.summaryKillsEl.textContent = String(summary.kills);
    this.summaryTimeEl.textContent = formatTime(summary.timeSeconds);
    this.summaryGoldEl.textContent = String(summary.gold);
    this.summarySoulsEl.textContent = String(summary.souls);
    this.summaryBossEl.textContent = summary.bossDefeated ? 'Vanquished' : 'Unbroken';

    if (isVictory && summary.unlockedPower) {
      this.summaryPowerCardEl.classList.remove('bb-hidden');
      this.summaryPowerNameEl.textContent = summary.unlockedPower.name;
      this.summaryPowerDescEl.textContent = summary.unlockedPower.description;
    } else {
      this.summaryPowerCardEl.classList.add('bb-hidden');
    }

    const showRevive = !isVictory && !summary.revivedOnce;
    this.reviveAdBtnEl.classList.toggle('bb-hidden', !showRevive);

    const showDoubleSouls = summary.souls > 0;
    this.doubleSoulsAdBtnEl.classList.toggle('bb-hidden', !showDoubleSouls);
    this.doubleSoulsAdBtnEl.disabled = this.doubledSoulsClaimed;
    this.doubleSoulsAdBtnEl.textContent = this.doubledSoulsClaimed
      ? '2× Souls Claimed'
      : '2× Souls (Ad)';

    this.renderShrineInto(this.summaryShrineHostEl, save);
  }

  getTouchInput(): Partial<InputActions> {
    const snapshot: Partial<InputActions> = {
      left: this.touchState.left,
      right: this.touchState.right,
      jumpHeld: this.touchState.jumpHeld,
      jumpPressed: this.touchState.jumpPressed,
      rollPressed: this.touchState.rollPressed,
      attackPressed: this.touchState.attackPressed,
      chakramPressed: this.touchState.chakramPressed,
      healPressed: this.touchState.healPressed,
    };

    this.touchState.jumpPressed = false;
    this.touchState.rollPressed = false;
    this.touchState.attackPressed = false;
    this.touchState.chakramPressed = false;
    this.touchState.healPressed = false;

    return snapshot;
  }

  destroy(): void {
    this.destroyChronicleBook();
    for (const off of this.cleanupListeners) {
      off();
    }
    this.cleanupListeners = [];
    this.muteButtons = [];
    this.container.replaceChildren();
  }
}
