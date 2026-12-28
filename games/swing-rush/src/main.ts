import './styles.css';
import { SoundEngine } from './audio/soundEngine';
import { GameEngine } from './engine/gameEngine';
import { crazyGames } from './sdk/crazygames';
import { SaveManager } from './state/saveManager';
import { UIManager } from './ui/uiManager';

async function bootstrap(): Promise<void> {
  const sound = new SoundEngine();
  await crazyGames.init((platformMuted) => sound.setPlatformMuted(platformMuted));

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    throw new Error('Missing #game-canvas or #ui-root element');
  }

  const saveManager = new SaveManager();
  sound.setVolume(saveManager.data.settings.volume);
  sound.setUserMuted(saveManager.data.settings.muted);
  sound.setMusicEnabled(saveManager.data.settings.musicEnabled);
  sound.setSoundTheme(saveManager.data.settings.soundTheme);

  let ui: UIManager;
  const engine = new GameEngine(canvas, saveManager, sound, (hud) => {
    ui.render(hud);
  });
  ui = new UIManager(uiRoot, engine);

  // Responsive resize
  window.addEventListener('resize', () => engine.resize());

  // Pointer controls on canvas
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2) {
      engine.triggerDash();
      return;
    }
    engine.setGrappleInput(true);
  });

  window.addEventListener('pointerup', () => {
    engine.setGrappleInput(false);
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();
      if (engine.phase === 'gameover') {
        engine.startRun();
      } else {
        engine.setGrappleInput(true);
      }
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
      engine.triggerDash();
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      if (engine.phase === 'playing') engine.pause();
      else if (engine.phase === 'paused') engine.resume();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      engine.setGrappleInput(false);
    }
  });

  // Auto-pause when tab loses visibility (CrazyGames QA requirement)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && engine.phase === 'playing') {
      engine.pause();
    }
  });

  engine.startLoop();
}

bootstrap();
