// main.js — Phaser config + scene registration + ?shot= autopilot entry.
import Phaser from 'phaser';
import { AtticScene } from './game.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#100f0f',
  render: { pixelArt: true, antialias: false },
  scene: [AtticScene],
};

const game = new Phaser.Game(config);
game.scene.start('Attic', { shot });
