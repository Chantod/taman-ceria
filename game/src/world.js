// Taman Ceria — world state and rules: planting, watering, growth, pests,
// weather, harvest, seasons and the day cycle. No drawing here, only rules.

import {
  BEDS, PLOTS_PER_BED, CROPS, START_COINS, START_SEEDS, TOTAL_DAYS,
  GOAL_COINS, GROWTH_WATERED, GROWTH_DRY, GROWTH_SEASON_BONUS,
  PEST_CHANCE_PER_DAY, PEST_VALUE_LOSS, cropById, seasonOfDay, stageOf,
} from './config.js';
import { makeRandom, chance, pick } from './random.js';

export const WEATHERS = [
  { id: 'sunny',  name: 'Cerah',  icon: '☀️', weight: 0.5 },
  { id: 'cloudy', name: 'Berawan', icon: '☁️', weight: 0.25 },
  { id: 'rain',   name: 'Hujan',  icon: '🌧️', weight: 0.25 },
];

export function newWorld(seed = 7) {
  const random = makeRandom(seed);
  const plots = [];
  for (let bed = 0; bed < BEDS; bed++) {
    for (let i = 0; i < PLOTS_PER_BED; i++) {
      plots.push({ bed, index: i, crop: null, progress: 0, watered: false, pest: false, pulse: 0 });
    }
  }
  return {
    seed,
    random,
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvested: 0,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots,
    weather: pick(random, WEATHERS),
    log: ['Selamat datang di Taman Ceria! Tanam benih pertamamu.'],
    goalReached: false,
    over: false,
    selectedCrop: 'tomat',
    tool: 'water', // 'seed' | 'water' | 'harvest' | 'shovel'
    muted: false,
    lastAction: null,
  };
}

export function plotAt(world, bed, index) {
  return world.plots[bed * PLOTS_PER_BED + index];
}

export function season(world) {
  return seasonOfDay(world.day);
}

export function plotStage(plot) {
  return plot.crop ? stageOf(plot.progress) : -1;
}

function say(world, message) {
  world.log.unshift(message);
  if (world.log.length > 4) world.log.length = 4;
}

// --- actions ---------------------------------------------------------------

export function plantSeed(world, plot) {
  const crop = cropById(world.selectedCrop);
  if (plot.crop) { say(world, 'Petak ini sudah ditanami.'); return false; }
  if ((world.seeds[crop.id] ?? 0) <= 0) {
    say(world, `Benih ${crop.name} habis — beli dulu di toko benih.`);
    return false;
  }
  world.seeds[crop.id]--;
  plot.crop = crop.id;
  plot.progress = 0.01;
  plot.watered = false;
  plot.pest = false;
  plot.pulse = 1;
  world.lastAction = 'plant';
  say(world, `${crop.name} ditanam. Siram agar cepat tumbuh!`);
  return true;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seed) { say(world, `Koin kurang untuk benih ${crop.name}.`); return false; }
  world.coins -= crop.seed;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + 1;
  world.lastAction = 'buy';
  say(world, `Beli 1 benih ${crop.name} (Rp${crop.seed}).`);
  return true;
}

export function waterPlot(world, plot) {
  if (!plot.crop) { say(world, 'Tidak ada tanaman untuk disiram.'); return false; }
  if (plot.watered) { say(world, 'Tanah ini sudah lembap.'); return false; }
  plot.watered = true;
  plot.pulse = 1;
  world.lastAction = 'water';
  say(world, 'Disiram! Tanah lembap, tanaman senang.');
  return true;
}

export function harvestPlot(world, plot) {
  if (!plot.crop) return false;
  if (plot.progress < 1) { say(world, 'Belum matang — tunggu sampai siap panen.'); return false; }
  const crop = cropById(plot.crop);
  let value = crop.sell;
  if (plot.pest) value = Math.max(1, value - PEST_VALUE_LOSS);
  if (season(world).id === crop.season) value += 4; // harga musim: panen di musim favorit lebih mahal
  world.coins += value;
  world.earned += value;
  world.harvested++;
  world.harvest[crop.id]++;
  plot.crop = null;
  plot.progress = 0;
  plot.watered = false;
  plot.pest = false;
  plot.pulse = 1;
  world.lastAction = 'harvest';
  say(world, `Panen ${crop.name}! +Rp${value}.`);
  if (!world.goalReached && world.earned >= GOAL_COINS) {
    world.goalReached = true;
    say(world, '🎉 PANEN RAYA! Kamu meraup Rp500 dari kebunmu!');
  }
  return true;
}

export function squashPest(world, plot) {
  if (!plot.pest) return false;
  plot.pest = false;
  plot.pulse = 1;
  world.lastAction = 'squash';
  say(world, 'Hama diusir! Tanaman aman lagi.');
  return true;
}

export function clearPlot(world, plot) {
  if (!plot.crop) return false;
  const crop = cropById(plot.crop);
  plot.crop = null;
  plot.progress = 0;
  plot.watered = false;
  plot.pest = false;
  world.lastAction = 'clear';
  say(world, `${crop.name} dicabut dari petak.`);
  return true;
}

// Apply the currently selected tool to a plot. Returns true when something happened.
export function applyTool(world, plot) {
  if (plot.pest && world.tool !== 'shovel') return squashPest(world, plot);
  if (world.tool === 'seed') return plantSeed(world, plot);
  if (world.tool === 'water') return waterPlot(world, plot);
  if (world.tool === 'harvest') return harvestPlot(world, plot);
  if (world.tool === 'shovel') return clearPlot(world, plot);
  return false;
}

// --- day cycle -------------------------------------------------------------

function rollWeather(world) {
  const r = world.random();
  let acc = 0;
  for (const w of WEATHERS) {
    acc += w.weight;
    if (r <= acc) return w;
  }
  return WEATHERS[0];
}

export function endDay(world) {
  if (world.over) return;
  const today = season(world);
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    let gain = plot.watered ? GROWTH_WATERED : GROWTH_DRY;
    if (today.id === crop.season) gain += GROWTH_SEASON_BONUS;
    if (plot.pest) gain *= 0.4;
    plot.progress = Math.min(1, plot.progress + gain);
    plot.watered = false;
    if (plot.progress < 1 && chance(world.random, PEST_CHANCE_PER_DAY)) {
      plot.pest = true;
    }
  }
  world.day++;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    say(world, `Musim selesai! Total panen: ${world.harvested} tanaman, Rp${world.earned} diraup.`);
    return;
  }
  world.weather = rollWeather(world);
  if (world.weather.id === 'rain') {
    for (const plot of world.plots) if (plot.crop) plot.watered = true;
    say(world, `Hari ${world.day} — hujan turun, semua tanaman tersiram gratis!`);
  } else {
    say(world, `Hari ${world.day} (${season(world).name}) — cuaca ${world.weather.name.toLowerCase()}.`);
  }
  world.lastAction = 'day';
}
