// Taman Ceria — entry point: canvas setup, game loop, shot scenes, status line.

import { VIEW } from './config.js';
import { newWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const world = newWorld(seed);
const shot = params.get('shot');
if (shot) applyShot(world, shot);

let lastStatus = '';
function announce() {
  const line = `Hari ${world.day}, koin Rp${world.coins}, ${world.log[0] || ''}`;
  if (line !== lastStatus) {
    lastStatus = line;
    statusEl.textContent = line;
  }
}
announce();
attachInput(canvas, world, { onChange: announce });

let start = performance.now();
function frame(now) {
  const t = now - start;
  for (const plot of world.plots) {
    if (plot.pulse > 0) plot.pulse = Math.max(0, plot.pulse - 0.03);
  }
  render(ctx, world, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
