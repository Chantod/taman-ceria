// Taman Ceria — deterministic screenshot scenes. ?shot=start|play|harvest|end
// (plus optional &seed=) stages the garden so every screenshot shows the game
// at its best: beds with crops at several growth stages, the watering can in
// the gardener's hand, seed and harvest inventories, and the season calendar.

import { plotAt } from './world.js';

function setPlot(world, bed, index, crop, progress, watered = false, pest = false) {
  const plot = plotAt(world, bed, index);
  plot.crop = crop;
  plot.progress = progress;
  plot.watered = watered;
  plot.pest = pest;
}

export function applyShot(world, name) {
  world.tool = 'water';
  if (name === 'start') {
    world.day = 1;
    world.coins = 60;
    world.earned = 0;
    world.seeds = { wortel: 3, tomat: 2, stroberi: 1, labu: 0, jagung: 0 };
    setPlot(world, 0, 0, 'tomat', 0.05);
    setPlot(world, 0, 1, 'tomat', 0.3, true);
    setPlot(world, 0, 2, 'wortel', 0.6, true);
    setPlot(world, 0, 3, 'wortel', 1.0);
    setPlot(world, 0, 4, 'stroberi', 0.45);
    setPlot(world, 1, 0, 'wortel', 0.15);
    setPlot(world, 1, 1, 'tomat', 0.85, true);
    setPlot(world, 1, 2, 'stroberi', 0.1);
    setPlot(world, 1, 4, 'labu', 0.55);
    setPlot(world, 2, 1, 'jagung', 0.35, true);
    setPlot(world, 2, 3, 'tomat', 0.7);
    setPlot(world, 2, 0, 'stroberi', 0.5, true);
    setPlot(world, 2, 2, 'labu', 0.25);
    setPlot(world, 2, 4, 'wortel', 0.8, true);
    setPlot(world, 2, 5, 'jagung', 0.15);
    setPlot(world, 3, 0, 'tomat', 0.65, true);
    setPlot(world, 3, 2, 'stroberi', 0.9);
    world.weather = { id: 'sunny', name: 'Cerah', icon: '☀️', weight: 0.5 };
    world.log = ['Selamat datang! Tanam benih pertamamu.', 'Siram tanaman agar cepat tumbuh.'];
  } else if (name === 'play') {
    world.day = 14;
    world.coins = 148;
    world.earned = 122;
    world.harvested = 9;
    world.seeds = { wortel: 2, tomat: 1, stroberi: 2, labu: 1, jagung: 0 };
    world.harvest = { wortel: 4, tomat: 3, stroberi: 2, labu: 0, jagung: 0 };
    setPlot(world, 0, 0, 'tomat', 1.0);
    setPlot(world, 0, 1, 'jagung', 0.9, true);
    setPlot(world, 0, 2, 'wortel', 0.4, true);
    setPlot(world, 0, 3, 'stroberi', 1.0);
    setPlot(world, 0, 4, 'labu', 0.65);
    setPlot(world, 0, 5, 'tomat', 0.2);
    setPlot(world, 1, 0, 'wortel', 1.0);
    setPlot(world, 1, 1, 'tomat', 0.55, true);
    setPlot(world, 1, 2, 'stroberi', 0.75, false, true); // aphid pest on this one
    setPlot(world, 1, 3, 'jagung', 0.5);
    setPlot(world, 1, 5, 'labu', 0.3, true);
    setPlot(world, 2, 0, 'tomat', 0.85, true);
    setPlot(world, 2, 2, 'wortel', 0.6);
    setPlot(world, 2, 4, 'stroberi', 1.0);
    setPlot(world, 3, 1, 'labu', 1.0);
    setPlot(world, 3, 3, 'jagung', 0.7, true);
    world.weather = { id: 'cloudy', name: 'Berawan', icon: '☁️', weight: 0.25 };
    world.log = ['Hama di stroberi — klik untuk mengusir!', 'Musim Panas: tomat & jagung tumbuh subur.'];
  } else if (name === 'harvest') {
    world.day = 23;
    world.coins = 312;
    world.earned = 342;
    world.harvested = 21;
    world.seeds = { wortel: 4, tomat: 3, stroberi: 2, labu: 2, jagung: 1 };
    world.harvest = { wortel: 8, tomat: 7, stroberi: 4, labu: 2, jagung: 0 };
    world.tool = 'harvest';
    setPlot(world, 0, 0, 'labu', 1.0);
    setPlot(world, 0, 1, 'tomat', 1.0);
    setPlot(world, 0, 2, 'wortel', 1.0);
    setPlot(world, 0, 3, 'stroberi', 1.0);
    setPlot(world, 0, 4, 'jagung', 0.95, true);
    setPlot(world, 0, 5, 'labu', 0.7);
    setPlot(world, 1, 0, 'tomat', 1.0);
    setPlot(world, 1, 1, 'wortel', 0.5, true);
    setPlot(world, 1, 2, 'labu', 1.0);
    setPlot(world, 1, 4, 'stroberi', 0.85);
    setPlot(world, 2, 0, 'jagung', 1.0);
    setPlot(world, 2, 1, 'tomat', 0.6, true);
    setPlot(world, 2, 3, 'wortel', 1.0);
    setPlot(world, 3, 0, 'labu', 1.0);
    setPlot(world, 3, 2, 'stroberi', 1.0);
    setPlot(world, 3, 4, 'tomat', 0.45);
    world.weather = { id: 'sunny', name: 'Cerah', icon: '☀️', weight: 0.5 };
    world.log = ['Panen besar! Labu musim gugur naik harga.', 'Klik tanaman berkilau untuk memanen.'];
  } else if (name === 'end') {
    world.day = 40;
    world.coins = 520;
    world.earned = 548;
    world.harvested = 34;
    world.goalReached = true;
    world.seeds = { wortel: 5, tomat: 4, stroberi: 3, labu: 2, jagung: 2 };
    world.harvest = { wortel: 12, tomat: 10, stroberi: 7, labu: 3, jagung: 2 };
    setPlot(world, 0, 0, 'tomat', 1.0);
    setPlot(world, 0, 1, 'wortel', 1.0);
    setPlot(world, 0, 2, 'stroberi', 1.0);
    setPlot(world, 0, 3, 'labu', 1.0);
    setPlot(world, 0, 4, 'jagung', 1.0);
    setPlot(world, 0, 5, 'tomat', 0.9, true);
    setPlot(world, 1, 0, 'wortel', 1.0);
    setPlot(world, 1, 2, 'labu', 1.0);
    setPlot(world, 1, 3, 'stroberi', 1.0);
    setPlot(world, 2, 1, 'jagung', 1.0);
    setPlot(world, 2, 3, 'tomat', 1.0);
    setPlot(world, 3, 0, 'labu', 1.0);
    setPlot(world, 3, 2, 'wortel', 1.0);
    world.weather = { id: 'sunny', name: 'Cerah', icon: '☀️', weight: 0.5 };
    world.log = ['🎉 PANEN RAYA! Rp500 diraup dari kebun!', 'Kebun emas — semua bed penuh panen.'];
  }
}
