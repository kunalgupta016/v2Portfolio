import type { HudSnapshot } from '../engine/gameEngine';
import { GameEngine, SHARD_REVIVE_COST } from '../engine/gameEngine';
import { BIOMES, LEVELS } from '../engine/levels';
import { crazyGames } from '../sdk/crazygames';
import { getUpgradeCost, SKINS, UPGRADE_DEFS } from '../state/saveManager';
import type { SkinId, SoundTheme, UpgradeLevels } from '../types/game';

type SubScreen = 'none' | 'sectors' | 'upgrades' | 'skins' | 'settings';

export class UIManager {
  private root: HTMLElement;
  private engine: GameEngine;
  private subScreen: SubScreen = 'none';
  private lastPhase = '';
  private lastSubScreen: SubScreen = 'none';
  private lastHud: HudSnapshot | null = null;
  private hudMounted = false;
  private lastGameOverKey = '';
  private editingName = false;
  private hudEls: {
    score: HTMLElement | null;
    combo: HTMLElement | null;
    shards: HTMLElement | null;
    meta: HTMLElement | null;
    dashBtn: HTMLElement | null;
    dashFill: HTMLElement | null;
    muteBtn: HTMLElement | null;
    odWrap: HTMLElement | null;
    odFill: HTMLElement | null;
    odTime: HTMLElement | null;
  } | null = null;

  constructor(root: HTMLElement, engine: GameEngine) {
    this.root = root;
    this.engine = engine;
  }

  render(hud: HudSnapshot): void {
    this.lastHud = hud;

    if (hud.phase === 'playing') {
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      this.lastPhase = 'playing';
      if (!this.hudMounted) {
        this.mountHud();
        this.hudMounted = true;
      }
      this.updateHudValues(hud);
      return;
    }

    this.hudMounted = false;

    const gameOverKey =
      hud.phase === 'gameover'
        ? `${hud.stats.score}-${hud.stats.shardReviveUsed}-${hud.stats.adReviveUsed}-${hud.stats.doubleShardsClaimed}`
        : '';

    if (
      hud.phase !== this.lastPhase ||
      this.subScreen !== this.lastSubScreen ||
      gameOverKey !== this.lastGameOverKey
    ) {
      this.lastPhase = hud.phase;
      this.lastSubScreen = this.subScreen;
      this.lastGameOverKey = gameOverKey;
      this.renderOverlay(hud);
    }
  }

  private mountHud(): void {
    this.root.innerHTML = `
      <div class="hud">
        <div class="hud-group">
          <div class="hud-row">
            <div class="pill">
              <span id="hud-score" class="score-val">0</span>
              <span id="hud-combo" class="combo-badge" style="display:none;">x1</span>
            </div>
            <div id="hud-shards" class="pill" style="color: var(--cyan);">💎 0</div>
          </div>
          <div class="hud-row">
            <div id="hud-meta" class="pill" style="font-size: 12px; color: var(--muted);">
              0m &nbsp;•&nbsp; 0 px/s
            </div>
          </div>
        </div>

        <div id="hud-overdrive" class="overdrive-pill" style="display:none;">
          <span>⚡ OVERDRIVE</span>
          <div class="overdrive-bar-wrap">
            <div id="hud-overdrive-fill" class="overdrive-bar-fill" style="width:100%"></div>
          </div>
          <span id="hud-overdrive-time">6.0s</span>
        </div>

        <div class="hud-group" style="align-items: flex-end;">
          <div class="hud-row">
            <button id="btn-dash" class="dash-btn">⚡ DASH</button>
            <div class="pill" style="padding: 10px 12px;">
              <div class="dash-bar-wrap">
                <div id="hud-dash-fill" class="dash-bar-fill" style="width: 100%"></div>
              </div>
            </div>
            <button id="btn-mute" class="icon-btn">🔊</button>
            <button id="btn-pause" class="icon-btn">⏸</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-dash')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.triggerDash();
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const s = this.engine.saveManager.data.settings;
      s.muted = !s.muted;
      this.engine.sound.setUserMuted(s.muted);
      this.engine.saveManager.save();
      const muteBtn = this.root.querySelector('#btn-mute');
      if (muteBtn) muteBtn.textContent = s.muted ? '🔇' : '🔊';
    });

    this.root.querySelector('#btn-pause')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.pause();
    });

    this.hudEls = {
      score: this.root.querySelector('#hud-score'),
      combo: this.root.querySelector('#hud-combo'),
      shards: this.root.querySelector('#hud-shards'),
      meta: this.root.querySelector('#hud-meta'),
      dashBtn: this.root.querySelector('#btn-dash'),
      dashFill: this.root.querySelector('#hud-dash-fill'),
      muteBtn: this.root.querySelector('#btn-mute'),
      odWrap: this.root.querySelector('#hud-overdrive'),
      odFill: this.root.querySelector('#hud-overdrive-fill'),
      odTime: this.root.querySelector('#hud-overdrive-time'),
    };
  }

  private updateHudValues(hud: HudSnapshot): void {
    const els = this.hudEls;
    if (!els) return;

    if (els.score) els.score.textContent = hud.score.toLocaleString();

    if (els.combo) {
      if (hud.combo > 1) {
        els.combo.style.display = 'inline-block';
        els.combo.textContent = `x${hud.combo}`;
      } else {
        els.combo.style.display = 'none';
      }
    }

    if (els.shards) els.shards.textContent = `💎 ${hud.shards}`;

    if (els.meta) {
      const shieldHtml = hud.hasShield
        ? `&nbsp;•&nbsp; <span style="color: var(--emerald);">🛡${hud.shieldCount > 1 ? ` x${hud.shieldCount}` : ' AEGIS'}</span>`
        : '';
      if (hud.mode === 'level') {
        els.meta.innerHTML = `S${String(hud.levelId).padStart(2, '0')} &nbsp;•&nbsp; ${hud.distance}/${hud.targetDistance}m &nbsp;•&nbsp; ${hud.elapsedTime.toFixed(1)}s/${hud.parTime}s${shieldHtml}`;
      } else {
        els.meta.innerHTML = `${hud.distance}m &nbsp;•&nbsp; ${hud.speed} px/s${shieldHtml}`;
      }
    }

    if (els.dashBtn) {
      els.dashBtn.classList.toggle('ready', hud.dashCharge >= 1);
    }

    if (els.dashFill) {
      els.dashFill.style.width = `${Math.round(hud.dashCharge * 100)}%`;
    }

    if (els.muteBtn) {
      els.muteBtn.textContent = this.engine.saveManager.data.settings.muted ? '🔇' : '🔊';
    }

    if (els.odWrap) {
      if (hud.overdriveTimer > 0) {
        els.odWrap.style.display = 'flex';
        if (els.odFill) {
          els.odFill.style.width = `${Math.round((hud.overdriveTimer / hud.overdriveMax) * 100)}%`;
        }
        if (els.odTime) {
          els.odTime.textContent = `${hud.overdriveTimer.toFixed(1)}s`;
        }
      } else {
        els.odWrap.style.display = 'none';
      }
    }
  }

  private renderOverlay(hud: HudSnapshot): void {
    if (this.subScreen === 'sectors') {
      this.renderSectors();
      return;
    }
    if (this.subScreen === 'upgrades') {
      this.renderUpgrades();
      return;
    }
    if (this.subScreen === 'skins') {
      this.renderSkins();
      return;
    }
    if (this.subScreen === 'settings') {
      this.renderSettings();
      return;
    }

    const save = this.engine.saveManager.data;

    if (hud.phase === 'menu') {
      if (!save.playerName || this.editingName) {
        this.renderNamePrompt(save.playerName, hud);
        return;
      }

      const skin = this.engine.saveManager.getSkin();
      this.root.innerHTML = `
        <div class="overlay menu-layout">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="brand-tag">⛰️ MADE IN INDIA // HIMALAYAN JUNGLE</div>
              <span style="font-family:var(--font-mono);font-size:11px;color:var(--muted);font-weight:700;">v1.0</span>
            </div>

            <div class="welcome-bar">
              <span>NAMASTE,</span>
              <span class="welcome-name">${this.escapeHtml(save.playerName)}</span>
              <span>✦</span>
              <button id="btn-edit-name" class="edit-name-btn" title="Change Name">✎</button>
            </div>

            <div>
              <h1 class="title">SWING <span>RUSH</span></h1>
              <p class="subtitle" style="margin-top:4px;text-align:left;">Swing across misty peaks &amp; ancient jungle canopies.</p>
            </div>

            <div class="stats-grid">
              <div class="stat-box">
                <div class="stat-label">Best Score</div>
                <div class="stat-value" style="color: var(--accent);">${save.highScore.toLocaleString()}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Best Dist</div>
                <div class="stat-value">${save.bestDistance}m</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Shards</div>
                <div class="stat-value" style="color: var(--cyan);">💎 ${save.shards.toLocaleString()}</div>
              </div>
            </div>

            <div class="skin-banner">
              <div class="skin-banner-left">
                <div class="skin-orb" style="background:${skin.primary};box-shadow:0 0 12px ${skin.primary};"></div>
                <div>
                  <div style="font-size:12px;font-weight:800;">${skin.name}</div>
                  <div style="font-size:11px;color:var(--muted);">${skin.powerLabel}</div>
                </div>
              </div>
              <button id="btn-quick-skins" class="icon-btn" style="padding:5px 10px;font-size:11px;">CHANGE</button>
            </div>

            <div class="how-to-grid">
              <div class="how-step">
                <b>1. GRAPPLE &amp; SWING</b>
                Hold <b>Click / Space / Touch</b> to latch onto overhead nodes &amp; build speed.
              </div>
              <div class="how-step">
                <b>2. PERFECT LAUNCH</b>
                Release moving <b>upward</b> for speed boost &amp; <b>x10 Overdrive</b>.
              </div>
              <div class="how-step">
                <b>3. AIR DASH</b>
                Press <b>Right-Click / Shift / E</b> to dash &amp; shatter Crystal Barriers.
              </div>
              <div class="how-step">
                <b>4. TRAMPOLINES</b>
                Drop onto <b>▲ ▲ ▲ Pads</b> at the bottom to bounce back up if you slow down.
              </div>
            </div>

            <div class="btn-row">
              <button id="btn-sectors" class="btn-primary">⛰️ SECTOR LEVELS</button>
              <button id="btn-play" class="btn-secondary" style="border-color:var(--accent-2);color:var(--accent-2);font-weight:900;">∞ ENDLESS</button>
            </div>

            <div class="btn-row">
              <button id="btn-upgrades" class="btn-secondary">⚙ UPGRADES</button>
              <button id="btn-skins" class="btn-secondary">🎨 SKINS</button>
              <button id="btn-settings" class="btn-secondary">🔊 SETTINGS</button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector('#btn-edit-name')?.addEventListener('click', () => {
        this.engine.sound.unlock();
        this.engine.sound.playUiClick();
        this.editingName = true;
        this.renderOverlay(hud);
      });

      this.root.querySelector('#btn-quick-skins')?.addEventListener('click', () => {
        this.engine.sound.unlock();
        this.engine.sound.playUiClick();
        this.subScreen = 'skins';
        this.lastSubScreen = 'skins';
        this.renderOverlay(hud);
      });

      this.root.querySelector('#btn-sectors')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'sectors';
        this.lastSubScreen = 'sectors';
        this.renderOverlay(hud);
      });
      this.root.querySelector('#btn-play')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.engine.startRun('endless');
      });
      this.root.querySelector('#btn-upgrades')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'upgrades';
        this.lastSubScreen = 'upgrades';
        this.renderOverlay(hud);
      });
      this.root.querySelector('#btn-skins')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'skins';
        this.lastSubScreen = 'skins';
        this.renderOverlay(hud);
      });
      this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'settings';
        this.lastSubScreen = 'settings';
        this.renderOverlay(hud);
      });
      return;
    }

    if (hud.phase === 'paused') {
      this.root.innerHTML = `
        <div class="overlay">
          <div class="card">
            <h2 class="title" style="font-size: 28px;">PAUSED</h2>
            <button id="btn-resume" class="btn-primary">RESUME</button>
            <div class="btn-row">
              <button id="btn-restart" class="btn-secondary">RESTART</button>
              <button id="btn-settings" class="btn-secondary">SETTINGS</button>
              <button id="btn-menu" class="btn-secondary">MENU</button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector('#btn-resume')?.addEventListener('click', () => this.engine.resume());
      this.root.querySelector('#btn-restart')?.addEventListener('click', () => this.engine.startRun());
      this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
        this.subScreen = 'settings';
        this.lastSubScreen = 'settings';
        this.renderOverlay(hud);
      });
      this.root.querySelector('#btn-menu')?.addEventListener('click', () => this.engine.returnToMenu());
      return;
    }

    if (hud.phase === 'levelclear') {
      const st = hud.stats;
      const starsStr = '★'.repeat(st.starsEarned) + '☆'.repeat(3 - st.starsEarned);
      const hasNext = st.levelId < 12;
      this.root.innerHTML = `
        <div class="overlay">
          <div class="card">
            <div class="brand-tag">${hud.levelName}</div>
            <h2 class="title" style="font-size: 28px;">SECTOR <span>CLEARED</span></h2>
            <div class="stars-hero">${starsStr}</div>

            <div class="scroll-list" style="max-height:none;">
              <div class="list-item">
                <span>Reach Finish Gate (${hud.targetDistance}m)</span>
                <span style="color:var(--accent);font-weight:900;">★ PASS</span>
              </div>
              <div class="list-item">
                <span>Par Time (&le; ${hud.parTime}s) — ${st.elapsedTime.toFixed(1)}s</span>
                <span style="color:${st.starTimeMet ? 'var(--accent)' : 'var(--muted)'};font-weight:900;">${st.starTimeMet ? '★ PASS' : '☆ MISS'}</span>
              </div>
              <div class="list-item">
                <span>Shards (&ge; ${hud.targetShards}) — ${st.shardsCollected} earned</span>
                <span style="color:${st.starShardsMet ? 'var(--accent)' : 'var(--muted)'};font-weight:900;">${st.starShardsMet ? '★ PASS' : '☆ MISS'}</span>
              </div>
            </div>

            ${hasNext ? `<button id="btn-next-lvl" class="btn-primary">NEXT SECTOR</button>` : ''}
            <div class="btn-row">
              <button id="btn-replay-lvl" class="btn-secondary">REPLAY</button>
              <button id="btn-sectors-lvl" class="btn-secondary">SECTORS</button>
              <button id="btn-menu-lvl" class="btn-secondary">MENU</button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector('#btn-next-lvl')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.engine.startRun('level', st.levelId + 1);
      });
      this.root.querySelector('#btn-replay-lvl')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.engine.startRun('level', st.levelId);
      });
      this.root.querySelector('#btn-sectors-lvl')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'sectors';
        this.lastSubScreen = 'sectors';
        this.renderOverlay(hud);
      });
      this.root.querySelector('#btn-menu-lvl')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.engine.returnToMenu();
      });
      return;
    }

    if (hud.phase === 'gameover') {
      const st = hud.stats;
      const pName = this.escapeHtml(save.playerName || 'Explorer');
      this.root.innerHTML = `
        <div class="overlay">
          <div class="card">
            <div class="brand-tag">${pName}'S EXPEDITION</div>
            <h2 class="title" style="font-size: 28px;">RUN TERMINATED</h2>
            ${st.isNewBest ? `<div class="new-best">★ NEW HIGH SCORE ★</div>` : ''}

            <div class="stats-grid">
              <div class="stat-box">
                <div class="stat-label">Score</div>
                <div class="stat-value" style="color: var(--gold);">${st.score.toLocaleString()}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Distance</div>
                <div class="stat-value">${st.distance}m</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Max Combo</div>
                <div class="stat-value" style="color: var(--pink);">x${st.maxCombo}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Perfects</div>
                <div class="stat-value">${st.perfectReleases}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Near Miss</div>
                <div class="stat-value">${st.nearMisses}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Shards</div>
                <div class="stat-value" style="color: var(--cyan);">+${st.shardsCollected}</div>
              </div>
            </div>

            ${
              !st.shardReviveUsed && save.shards >= SHARD_REVIVE_COST
                ? `<button id="btn-revive-shards" class="btn-primary" style="background:var(--cyan);color:#050608;">💎 REVIVE (${SHARD_REVIVE_COST} SHARDS)</button>`
                : !st.adReviveUsed
                ? `<button id="btn-revive-ad" class="btn-reward">▶ REVIVE NOW (Rewarded Ad)</button>`
                : ''
            }
            ${
              !st.doubleShardsClaimed && st.shardsCollected > 0
                ? `<button id="btn-double" class="btn-reward">💎 2x SHARDS (+${st.shardsCollected})</button>`
                : ''
            }

            <button id="btn-retry" class="btn-primary">PLAY AGAIN</button>
            <div class="btn-row">
              <button id="btn-upgrades" class="btn-secondary">⚙ UPGRADES</button>
              <button id="btn-menu" class="btn-secondary">MENU</button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector('#btn-revive-shards')?.addEventListener('click', () => {
        this.engine.reviveWithShards();
      });

      this.root.querySelector('#btn-revive-ad')?.addEventListener('click', async () => {
        const ok = await crazyGames.requestAd('rewarded', (m) => this.engine.sound.setAdMuted(m));
        if (ok) this.engine.reviveWithAd();
      });

      this.root.querySelector('#btn-double')?.addEventListener('click', async () => {
        const ok = await crazyGames.requestAd('rewarded', (m) => this.engine.sound.setAdMuted(m));
        if (ok) this.engine.claimDoubleShards();
      });

      this.root.querySelector('#btn-retry')?.addEventListener('click', async () => {
        this.engine.sound.playUiClick();
        await crazyGames.requestAd('midgame', (m) => this.engine.sound.setAdMuted(m));
        this.engine.startRun();
      });

      this.root.querySelector('#btn-upgrades')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.subScreen = 'upgrades';
        this.lastSubScreen = 'upgrades';
        this.renderOverlay(hud);
      });

      this.root.querySelector('#btn-menu')?.addEventListener('click', () => {
        this.engine.sound.playUiClick();
        this.engine.returnToMenu();
      });
    }
  }

  private renderNamePrompt(currentName: string, hud: HudSnapshot): void {
    this.root.innerHTML = `
      <div class="overlay menu-layout">
        <div class="card" style="max-width:420px;">
          <div class="brand-tag">⛰️ SWING RUSH // EXPLORER ID</div>
          <h2 class="title" style="font-size:28px;">ENTER YOUR <span>NAME</span></h2>
          <p class="subtitle" style="text-align:left;">Your callsign will appear on your expedition card &amp; records.</p>

          <input
            id="inp-player-name"
            class="name-input"
            type="text"
            maxlength="18"
            placeholder="e.g. Aarav, Veer, Explorer..."
            value="${this.escapeHtml(currentName)}"
            autocomplete="off"
          />

          <div class="btn-row">
            <button id="btn-save-name" class="btn-primary">ENTER CANOPY</button>
            <button id="btn-skip-name" class="btn-secondary">SKIP</button>
          </div>
        </div>
      </div>
    `;

    const input = this.root.querySelector('#inp-player-name') as HTMLInputElement | null;
    input?.focus();

    const commit = (fallback?: string) => {
      const raw = (input?.value ?? '').trim();
      this.engine.saveManager.data.playerName = raw || fallback || 'Explorer';
      this.engine.saveManager.save();
      this.editingName = false;
      this.engine.sound.unlock();
      this.engine.sound.playUiClick();
      this.renderOverlay(hud);
    };

    this.root.querySelector('#btn-save-name')?.addEventListener('click', () => commit());
    this.root.querySelector('#btn-skip-name')?.addEventListener('click', () => commit('Explorer'));
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
    });
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private renderSectors(): void {
    const save = this.engine.saveManager.data;
    const totalStars = Object.values(save.levelStars).reduce((a, b) => a + b, 0);
    const cards = LEVELS.map((lvl) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const stars = save.levelStars[lvl.id] ?? 0;
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const biome = BIOMES[lvl.biome];
      return `
        <button class="sector-card" data-id="${lvl.id}" ${!unlocked ? 'disabled' : ''}>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="item-title">${lvl.name}</span>
            <span class="sector-stars">${unlocked ? starStr : '🔒'}</span>
          </div>
          <div class="item-desc">${biome.name} • ${lvl.targetDistance}m • Par ${lvl.parTime}s</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="overlay">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 class="title" style="font-size:22px;margin:0;">EXPEDITION SECTORS</h2>
            <div class="pill" style="color:var(--accent);">★ ${totalStars}/36</div>
          </div>
          <div class="sector-grid">${cards}</div>
          <button id="btn-back" class="btn-primary">BACK</button>
        </div>
      </div>
    `;

    this.root.querySelectorAll('.sector-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number((btn as HTMLElement).dataset.id);
        this.engine.sound.playUiClick();
        this.subScreen = 'none';
        this.lastSubScreen = 'none';
        this.engine.startRun('level', id);
      });
    });

    this.root.querySelector('#btn-back')?.addEventListener('click', () => {
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      if (this.lastHud) this.renderOverlay(this.lastHud);
    });
  }

  private renderUpgrades(): void {
    const save = this.engine.saveManager.data;
    const rows = UPGRADE_DEFS.map((def) => {
      const lvl = save.upgrades[def.key];
      const isMax = lvl >= def.maxLevel;
      const cost = getUpgradeCost(def, lvl);
      const canBuy = !isMax && save.shards >= cost;
      return `
        <div class="list-item">
          <div>
            <div class="item-title">${def.name} <span style="color: var(--cyan);">Lv.${lvl}/${def.maxLevel}</span></div>
            <div class="item-desc">${def.description}</div>
          </div>
          <button
            class="btn-secondary upgrade-buy"
            data-key="${def.key}"
            ${!canBuy ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}
          >
            ${isMax ? 'MAXED' : `💎 ${cost.toLocaleString()}`}
          </button>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="overlay">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 class="title" style="font-size:22px;margin:0;">BASECAMP UPGRADES</h2>
            <div class="pill" style="color:var(--cyan);">💎 ${save.shards.toLocaleString()}</div>
          </div>
          <div class="scroll-list">${rows}</div>
          <button id="btn-back" class="btn-primary">BACK</button>
        </div>
      </div>
    `;

    this.root.querySelectorAll('.upgrade-buy').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = (btn as HTMLElement).dataset.key as keyof UpgradeLevels;
        if (this.engine.saveManager.buyUpgrade(key)) {
          this.engine.sound.playPowerup();
          this.renderUpgrades();
        }
      });
    });

    this.root.querySelector('#btn-back')?.addEventListener('click', () => {
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      if (this.lastHud) this.renderOverlay(this.lastHud);
    });
  }

  private renderSkins(): void {
    const save = this.engine.saveManager.data;
    const rows = SKINS.map((s) => {
      const unlocked = save.unlockedSkins.includes(s.id);
      const selected = save.selectedSkin === s.id;
      const canBuy = unlocked || save.shards >= s.cost;
      return `
        <div class="list-item">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:22px;height:22px;border-radius:50%;background:${s.primary};box-shadow:0 0 12px ${s.primary};flex-shrink:0;"></div>
            <div>
              <div class="item-title">${s.name}</div>
              <div class="item-desc">${s.description}</div>
              <div class="item-desc" style="color:${s.id === 'cyan' ? 'var(--muted)' : 'var(--accent)'};font-weight:700;margin-top:3px;">${s.powerLabel}</div>
            </div>
          </div>
          <button
            class="btn-secondary skin-btn"
            data-id="${s.id}"
            ${!canBuy ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}
          >
            ${selected ? 'EQUIPPED' : unlocked ? 'EQUIP' : `💎 ${s.cost.toLocaleString()}`}
          </button>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="overlay">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 class="title" style="font-size:22px;margin:0;">SPIRIT SKINS</h2>
            <div class="pill" style="color:var(--cyan);">💎 ${save.shards.toLocaleString()}</div>
          </div>
          <div class="scroll-list">${rows}</div>
          <button id="btn-back" class="btn-primary">BACK</button>
        </div>
      </div>
    `;

    this.root.querySelectorAll('.skin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.id as SkinId;
        if (this.engine.saveManager.unlockOrSelectSkin(id)) {
          this.engine.sound.playUiClick();
          this.renderSkins();
        }
      });
    });

    this.root.querySelector('#btn-back')?.addEventListener('click', () => {
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      if (this.lastHud) this.renderOverlay(this.lastHud);
    });
  }

  private renderSettings(): void {
    const s = this.engine.saveManager.data.settings;
    this.root.innerHTML = `
      <div class="overlay">
        <div class="card">
          <h2 class="title" style="font-size:22px;margin:0;">SETTINGS</h2>

          <div class="toggle-row">
            <span>Sound Theme</span>
            <select id="sel-sound-theme" class="btn-secondary" style="padding:6px 10px;">
              <option value="himalayan" ${s.soundTheme === 'himalayan' ? 'selected' : ''}>Himalayan Flute &amp; Bamboo</option>
              <option value="jungle" ${s.soundTheme === 'jungle' ? 'selected' : ''}>Jungle Kalimba</option>
              <option value="zen" ${s.soundTheme === 'zen' ? 'selected' : ''}>Temple Bells &amp; Wind</option>
              <option value="synth" ${s.soundTheme === 'synth' ? 'selected' : ''}>Soft Lo-Fi Chill</option>
            </select>
          </div>

          <div class="toggle-row">
            <span>Background Music</span>
            <input id="chk-music" type="checkbox" ${s.musicEnabled ? 'checked' : ''} />
          </div>

          <div class="toggle-row">
            <span>Master Volume (${Math.round(s.volume * 100)}%)</span>
            <input id="rng-vol" type="range" min="0" max="1" step="0.05" value="${s.volume}" />
          </div>

          <div class="toggle-row">
            <span>Mute Audio</span>
            <input id="chk-mute" type="checkbox" ${s.muted ? 'checked' : ''} />
          </div>

          <div class="toggle-row">
            <span>Screen Shake</span>
            <input id="chk-shake" type="checkbox" ${s.screenShake ? 'checked' : ''} />
          </div>

          <div class="toggle-row">
            <span>Target Lock-on Guide</span>
            <input id="chk-guide" type="checkbox" ${s.showGuide ? 'checked' : ''} />
          </div>

          <button id="btn-reset-save" class="btn-secondary" style="color:var(--danger);border-color:rgba(255,42,85,0.4);">RESET SAVE DATA</button>
          <button id="btn-back" class="btn-primary">DONE</button>
        </div>
      </div>
    `;

    this.root.querySelector('#sel-sound-theme')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value as SoundTheme;
      s.soundTheme = val;
      this.engine.sound.setSoundTheme(val);
      this.engine.sound.previewTheme();
      this.engine.saveManager.save();
    });

    this.root.querySelector('#chk-music')?.addEventListener('change', (e) => {
      s.musicEnabled = (e.target as HTMLInputElement).checked;
      this.engine.sound.setMusicEnabled(s.musicEnabled);
      this.engine.saveManager.save();
    });

    this.root.querySelector('#rng-vol')?.addEventListener('input', (e) => {
      const v = parseFloat((e.target as HTMLInputElement).value);
      s.volume = v;
      this.engine.sound.setVolume(v);
      this.engine.saveManager.save();
    });

    this.root.querySelector('#chk-mute')?.addEventListener('change', (e) => {
      s.muted = (e.target as HTMLInputElement).checked;
      this.engine.sound.setUserMuted(s.muted);
      this.engine.saveManager.save();
    });

    this.root.querySelector('#chk-shake')?.addEventListener('change', (e) => {
      s.screenShake = (e.target as HTMLInputElement).checked;
      this.engine.saveManager.save();
    });

    this.root.querySelector('#chk-guide')?.addEventListener('change', (e) => {
      s.showGuide = (e.target as HTMLInputElement).checked;
      this.engine.saveManager.save();
    });

    this.root.querySelector('#btn-reset-save')?.addEventListener('click', () => {
      this.engine.saveManager.reset();
      this.engine.sound.setVolume(this.engine.saveManager.data.settings.volume);
      this.engine.sound.setUserMuted(this.engine.saveManager.data.settings.muted);
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      if (this.lastHud) this.renderOverlay(this.lastHud);
    });

    this.root.querySelector('#btn-back')?.addEventListener('click', () => {
      this.subScreen = 'none';
      this.lastSubScreen = 'none';
      if (this.lastHud) this.renderOverlay(this.lastHud);
    });
  }
}
