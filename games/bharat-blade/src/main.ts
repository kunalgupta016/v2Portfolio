import Phaser from 'phaser';
import './styles/game-ui.css';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaser-root',
  width: 1280,
  height: 720,
  transparent: true,
  antialias: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 1280 },
      debug: false,
    },
  },
  scene: [GameScene],
};

new Phaser.Game(config);
