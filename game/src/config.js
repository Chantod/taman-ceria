// Taman Ceria — game configuration: canvas size, crops, seasons, economy.
// All tuning lives here so the rest of the game reads plain numbers, never magic ones.

export const VIEW = { width: 1280, height: 800 };

export const SEASONS = [
  { id: 'spring', name: 'Semi',   color: '#7ec850', light: '#e8f7d8', days: 10 },
  { id: 'summer', name: 'Panas',  color: '#f2b705', light: '#fdf3cf', days: 10 },
  { id: 'autumn', name: 'Gugur',  color: '#e07b39', light: '#fdeeda', days: 10 },
  { id: 'winter', name: 'Dingin', color: '#5b8fd6', light: '#ddebfb', days: 10 },
];
export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 40;
export const GOAL_COINS = 500;

export const CROPS = [
  { id: 'wortel',    name: 'Wortel Jingga',  seed: 6,  sell: 14, days: 2, season: 'spring', color: '#f47b20', leaf: '#3f9e3f', fruit: '🥕' },
  { id: 'tomat',     name: 'Tomat Ceria',    seed: 10, sell: 22, days: 3, season: 'summer', color: '#e63946', leaf: '#2e8b57', fruit: '🍅' },
  { id: 'stroberi',  name: 'Stroberi Manis', seed: 12, sell: 28, days: 3, season: 'spring', color: '#ef476f', leaf: '#2e8b57', fruit: '🍓' },
  { id: 'labu',      name: 'Labu Kuning',    seed: 14, sell: 34, days: 4, season: 'autumn', color: '#f4a259', leaf: '#3f7d3f', fruit: '🎃' },
  { id: 'jagung',    name: 'Jagung Emas',    seed: 18, sell: 45, days: 5, season: 'summer', color: '#ffd60a', leaf: '#4c9a2a', fruit: '🌽' },
];

export const STAGES = [
  { name: 'benih',   label: 'Benih' },
  { name: 'tunas',   label: 'Tunas' },
  { name: 'muda',    label: 'Muda' },
  { name: 'rimbun',  label: 'Rimbun' },
  { name: 'panen',   label: 'Siap Panen' },
];

// Daily growth: a watered plot grows this much, a dry one this much; a crop in its
// favourite season grows a little faster. Progress 1.0 means mature.
export const GROWTH_WATERED = 0.5;
export const GROWTH_DRY = 0.2;
export const GROWTH_SEASON_BONUS = 0.15;
export const PEST_CHANCE_PER_DAY = 0.12;
export const PEST_VALUE_LOSS = 6;

export const START_COINS = 60;
export const START_SEEDS = { wortel: 3, tomat: 2, stroberi: 0, labu: 0, jagung: 0 };
export const BEDS = 4;
export const PLOTS_PER_BED = 6;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}
export function seasonOfDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[index], index, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}
export function stageOf(progress) {
  if (progress <= 0) return 0;
  if (progress < 0.25) return 1;
  if (progress < 0.5) return 2;
  if (progress < 0.8) return 3;
  return 4;
}
