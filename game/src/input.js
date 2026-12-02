// Taman Ceria — mouse and keyboard input: clicking plots, seed cards and tools,
// keyboard shortcuts, and the end-day / restart keys.

import { CROPS } from './config.js';
import { applyTool, buySeed, endDay, newWorld, plotAt } from './world.js';
import { hitZones } from './render.js';
import { playSound } from './audio.js';

function inside(x, y, rect) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function soundFor(action) {
  if (action === 'plant') return 'plant';
  if (action === 'water') return 'water';
  if (action === 'harvest') return 'harvest';
  if (action === 'buy') return 'buy';
  if (action === 'squash') return 'squash';
  if (action === 'day') return 'day';
  return 'error';
}

export function attachInput(canvas, world, hooks) {
  const zones = () => hitZones(world);

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const z = zones();
    const before = world.lastAction;
    world.lastAction = null;

    if (inside(x, y, z.endDay)) {
      endDay(world);
      playSound('day', world.muted);
      hooks.onChange();
      return;
    }
    for (const seedZone of z.seeds) {
      if (inside(x, y, seedZone)) {
        if (world.tool === 'seed' && world.selectedCrop === seedZone.crop) {
          buySeed(world, seedZone.crop);
        } else {
          world.selectedCrop = seedZone.crop;
          world.tool = 'seed';
        }
        playSound(world.lastAction ? soundFor(world.lastAction) : 'buy', world.muted);
        hooks.onChange();
        return;
      }
    }
    for (const [tool, rect] of Object.entries(z.tools)) {
      if (inside(x, y, rect)) {
        world.tool = tool;
        hooks.onChange();
        return;
      }
    }
    for (const plotZone of z.plots) {
      if (inside(x, y, plotZone)) {
        const plot = plotAt(world, plotZone.bed, plotZone.index);
        applyTool(world, plot);
        playSound(world.lastAction ? soundFor(world.lastAction) : 'error', world.muted);
        hooks.onChange();
        return;
      }
    }
    void before;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const cropIndex = ['1', '2', '3', '4', '5'].indexOf(key);
    if (cropIndex >= 0 && CROPS[cropIndex]) {
      world.selectedCrop = CROPS[cropIndex].id;
      world.tool = 'seed';
    } else if (key === 'w') world.tool = 'water';
    else if (key === 'h') world.tool = 'harvest';
    else if (key === 'x') world.tool = 'shovel';
    else if (key === 'm') world.muted = !world.muted;
    else if (key === ' ' || key === 'enter') {
      event.preventDefault();
      endDay(world);
      playSound('day', world.muted);
    } else if (key === 'r' && world.over) {
      const fresh = newWorld(world.seed);
      Object.keys(fresh).forEach((k) => { world[k] = fresh[k]; });
    } else {
      return;
    }
    hooks.onChange();
  });
}
